"""연습용 PyTorch. 자주 쓰는 문법만 진짜와 같게 동작한다 (난수로 정해지는 값은 진짜와 다르다)."""
import sys, types, copy, pickle
from collections import namedtuple, OrderedDict
import numpy as np
import lite_core
from lite_core import Node, grads, fix, wide, no_grad

__version__ = "연습용"
_rng = [np.random.default_rng()]


class dtype:
    def __init__(self, name, np_): self.name, self.np = name, np_
    def __repr__(self): return "torch." + self.name


float32 = float = dtype("float32", np.float32)
float64 = double = dtype("float64", np.float64)
int64 = long = dtype("int64", np.int64)
int32 = dtype("int32", np.int32)
bool = dtype("bool", np.bool_)
_DT = {np.dtype(d.np): d for d in (float32, float64, int64, int32, bool)}
_int, _float, _bool = __builtins__["int"] if isinstance(__builtins__, dict) else __builtins__.int, __builtins__["float"] if isinstance(__builtins__, dict) else __builtins__.float, __builtins__["bool"] if isinstance(__builtins__, dict) else __builtins__.bool


class Size(tuple):
    def __repr__(self): return f"torch.Size({list(self)})"
    def numel(self): return _int(np.prod(self))


_ValInd = namedtuple("max", ["values", "indices"])


class Tensor(Node):
    grad = None

    @classmethod
    def _plain(cls): return Tensor

    shape = property(lambda s: Size(s.data.shape))
    dtype = property(lambda s: _DT.get(s.data.dtype, str(s.data.dtype)))
    ndim = property(lambda s: s.data.ndim)
    T = property(lambda s: s._axes(tuple(range(s.data.ndim))[::-1]))
    is_leaf = property(lambda s: not s._prev)
    device = property(lambda s: "cpu")

    def size(self, d=None): return self.shape if d is None else self.shape[d]
    def dim(self): return self.data.ndim
    def numel(self): return self.data.size
    def item(self):
        if self.data.size != 1:
            raise RuntimeError(f"a Tensor with {self.data.size} elements cannot be converted to Scalar")
        return self.data.item()
    def tolist(self): return self.data.tolist()
    def numpy(self):
        if self.requires_grad:
            raise RuntimeError("Can't call numpy() on Tensor that requires grad. Use tensor.detach().numpy() instead.")
        return self.data
    def detach(self): return Tensor._new(self.data)
    def clone(self): return self * 1 if self.data.dtype.kind == "f" else Tensor._new(self.data.copy())
    def cpu(self): return self
    def cuda(self, *a): raise RuntimeError("이 연습용 환경에는 GPU 가 없어요")
    def to(self, x=None, *a, **k): return self._cast(x) if isinstance(x, dtype) else self
    def type(self, d): return self._cast(d)
    def _cast(self, d):
        if self.data.dtype == d.np: return self
        x = self.data
        return self._new(x.astype(d.np), [(self, lambda g: g.astype(x.dtype))] if d.np in (np.float32, np.float64) else [])
    def float(self): return self._cast(float32)
    def double(self): return self._cast(float64)
    def long(self): return self._cast(int64)
    def int(self): return self._cast(int32)
    def bool(self): return self._cast(bool)

    def requires_grad_(self, v=True):
        self.requires_grad = v
        return self

    def backward(self, gradient=None):
        if not self.requires_grad:
            raise RuntimeError("element 0 of tensors does not require grad and does not have a grad_fn")
        if gradient is None and self.data.size != 1:
            raise RuntimeError("grad can be implicitly created only for scalar outputs")
        if getattr(self, "_freed", False):
            raise RuntimeError("Trying to backward through the graph a second time")
        for n, g in grads(self, None if gradient is None else np.asarray(gradient)).values():
            if not n._prev and n.requires_grad:
                g = np.asarray(g, dtype=n.data.dtype).reshape(n.data.shape)
                n.grad = Tensor._new(g.copy() if n.grad is None else n.grad.data + g)
        if self._prev:
            self._freed = True

    def _in(self, new):
        if lite_core._grad[0] and self.requires_grad and not self._prev:
            raise RuntimeError("a leaf Variable that requires grad is being used in an in-place operation.")
        if lite_core._grad[0] and (self.requires_grad or new.requires_grad): return new
        self.data[...] = new.data
        return self
    def __iadd__(self, o): return self._in(self + o)
    def __isub__(self, o): return self._in(self - o)
    def __imul__(self, o): return self._in(self * o)
    def __itruediv__(self, o): return self._in(self / o)
    def __setitem__(self, k, v):
        un = lambda i: i.data if isinstance(i, Node) else i
        self.data[tuple(map(un, k)) if isinstance(k, tuple) else un(k)] = un(v)
    def zero_(self): self.data[...] = 0; return self
    def fill_(self, v): self.data[...] = v; return self
    def copy_(self, o): self.data[...] = o.data; return self

    def _sh(self, s): return tuple(s[0]) if len(s) == 1 and isinstance(s[0], (tuple, list)) else s
    def reshape(self, *s):
        s = self._sh(s)
        try: return self._reshape(s)
        except ValueError: raise RuntimeError(f"shape '{list(s)}' is invalid for input of size {self.data.size}") from None
    view = reshape
    def flatten(self, start_dim=0, end_dim=-1): return self._reshape(self.data.shape[:start_dim] + (-1,))
    def unsqueeze(self, d): return self._reshape(np.expand_dims(self.data, d).shape)
    def squeeze(self, d=None):
        if d is not None and self.data.shape[d] != 1: return self
        return self._reshape(np.squeeze(self.data, d).shape)
    def permute(self, *d): return self._axes(self._sh(d))
    def transpose(self, a, b):
        ax = list(range(self.data.ndim)); ax[a], ax[b] = ax[b], ax[a]
        return self._axes(tuple(ax))
    def t(self): return self.T

    def sum(self, dim=None, keepdim=False): return self._sum(tuple(dim) if isinstance(dim, list) else dim, keepdim)
    def mean(self, dim=None, keepdim=False):
        if self.data.dtype.kind != "f":
            raise RuntimeError("mean(): could not infer output dtype. Input dtype must be either a floating point or complex dtype. Got: Long")
        return self._mean(tuple(dim) if isinstance(dim, list) else dim, keepdim)
    def var(self, dim=None, keepdim=False, correction=1):
        n = self.data.size if dim is None else self.data.shape[dim]
        return ((self - self._mean(dim, True)) ** 2)._sum(dim, keepdim) / _float(n - correction) if dim is not None else ((self - self._mean()) ** 2)._sum() / _float(n - correction)
    def std(self, dim=None, keepdim=False, correction=1): return self.var(dim, keepdim, correction).sqrt()
    def _ext(self, f, af, dim, keepdim):
        if dim is None: return self._maxval(f=f)
        i = af(self.data, axis=dim)
        return _ValInd(self._maxval(dim, keepdim, f), Tensor._new(wide(np.expand_dims(i, dim) if keepdim else i)))
    def max(self, dim=None, keepdim=False): return self._ext(np.max, np.argmax, dim, keepdim)
    def min(self, dim=None, keepdim=False): return self._ext(np.min, np.argmin, dim, keepdim)
    def argmax(self, dim=None, keepdim=False): return Tensor._new(wide(np.argmax(self.data, axis=dim, keepdims=keepdim)))
    def argmin(self, dim=None, keepdim=False): return Tensor._new(wide(np.argmin(self.data, axis=dim, keepdims=keepdim)))
    def softmax(self, dim): return self._softmax(dim)
    def log_softmax(self, dim): return self._logsoftmax(dim)
    def clamp(self, min=None, max=None): return self._clip(min, max)
    clip = clamp
    def pow(self, k): return self ** k
    def round(self, decimals=0): return Tensor._new(np.round(self.data, decimals))
    def all(self): return Tensor._new(np.asarray(self.data.all()))
    def any(self): return Tensor._new(np.asarray(self.data.any()))
    def isnan(self): return Tensor._new(np.isnan(self.data))
    def eq(self, o): return self == o
    def cumsum(self, dim): return Tensor._new(np.cumsum(self.data, axis=dim))
    def add(self, o): return self + o
    def mul(self, o): return self * o

    def __repr__(self):
        s = np.array2string(self.data, separator=", ", precision=4, suppress_small=True, prefix="tensor(").replace("[ True", "[True") if self.data.shape else f"{self.data.item():.4f}" if self.data.dtype.kind == "f" else str(self.data.item())
        tail = ", requires_grad=True" if self.requires_grad and not self._prev else ", grad_fn=<…>" if self.requires_grad else ""
        return f"tensor({s}{tail})"


def tensor(data, dtype=None, requires_grad=False, device=None):
    if isinstance(data, Node): data = data.data
    if isinstance(data, (list, tuple)): data = _unwrap(data)
    a = wide(np.array(data))
    if a.dtype == object: raise ValueError("expected sequence of equal length")
    if dtype is not None: a = a.astype(dtype.np)
    elif a.dtype == np.float64 and not isinstance(data, (np.ndarray, np.generic)): a = a.astype(np.float32)
    if requires_grad and a.dtype.kind != "f": raise RuntimeError("Only Tensors of floating point and complex dtype can require gradients")
    t = Tensor._new(a)
    t.requires_grad = requires_grad
    return t


def _unwrap(x): return [_unwrap(i) if isinstance(i, (list, tuple)) else i.data if isinstance(i, Node) else i for i in x]


def as_tensor(a, dtype=None, device=None): return a if isinstance(a, Tensor) and dtype is None else tensor(a, dtype)
def from_numpy(a): return Tensor._new(wide(a))
FloatTensor = lambda x: tensor(x, dtype=float32)
LongTensor = lambda x: tensor(x, dtype=int64)


def _make(f):
    def g(*s, dtype=None, requires_grad=False, device=None):
        s = tuple(s[0]) if len(s) == 1 and isinstance(s[0], (tuple, list)) else s
        t = Tensor._new(np.asarray(f(s), dtype=np.float32 if dtype is None else dtype.np)); t.requires_grad = requires_grad
        return t
    return g


zeros, ones = _make(np.zeros), _make(np.ones)
rand, randn = _make(lambda s: _rng[0].random(s)), _make(lambda s: _rng[0].standard_normal(s))
def zeros_like(t): return Tensor._new(np.zeros_like(t.data))
def ones_like(t): return Tensor._new(np.ones_like(t.data))
def full(s, v): return tensor(np.full(s, v).tolist())
def eye(n): return Tensor._new(np.eye(n, dtype=np.float32))
def arange(*a, dtype=None): return tensor(np.arange(*a), dtype) if dtype or np.arange(*a).dtype.kind != "f" else tensor(np.arange(*a), float32)
def linspace(a, b, n): return Tensor._new(np.linspace(a, b, n).astype(np.float32))
def randint(lo, hi, size): return Tensor._new(_rng[0].integers(lo, hi, size))
def randperm(n): return Tensor._new(wide(_rng[0].permutation(n)))
def manual_seed(s): _rng[0] = np.random.default_rng(s)


def cat(ts, dim=0):
    ts = list(ts); cuts = np.cumsum([t.data.shape[dim] for t in ts])[:-1]
    return Tensor._new(np.concatenate([t.data for t in ts], axis=dim), [(t, lambda g, i=i: np.split(g, cuts, axis=dim)[i]) for i, t in enumerate(ts)])
def stack(ts, dim=0): return cat([t.unsqueeze(dim) for t in ts], dim)
def where(c, a, b):
    ref = a if isinstance(a, Tensor) else b if isinstance(b, Tensor) else tensor(0.0)
    m = c.data; a, b = ref._wrap(a), ref._wrap(b)
    from lite_core import shrink
    return Tensor._new(fix(np.where(m, a.data, b.data), a.data, b.data), [(a, lambda g: shrink(g * m, a.data.shape)), (b, lambda g: shrink(g * ~m, b.data.shape))])
def allclose(a, b, atol=1e-8, rtol=1e-5): return _bool(np.allclose(a.data, b.data, atol=atol, rtol=rtol))
def equal(a, b): return _bool(np.array_equal(a.data, b.data))
def is_tensor(x): return isinstance(x, Tensor)


for _n in "sum mean std max min argmax exp log sqrt abs relu sigmoid tanh softmax clamp matmul flatten reshape squeeze unsqueeze round transpose isnan var pow".split():
    globals()[_n] = (lambda n: lambda t, *a, **k: getattr(t, n)(*a, **k))(_n)
mm = matmul


class device:
    def __init__(self, n="cpu"): self.type = n
    def __repr__(self): return f"device(type='{self.type}')"
    __str__ = lambda s: s.type


cuda = types.SimpleNamespace(is_available=lambda: False, manual_seed_all=lambda s: None)
def save(o, path): pickle.dump({k: v.data for k, v in o.items()} if isinstance(o, dict) and all_tensors(o) else o, open(path, "wb"))
def all_tensors(o): return len(o) > 0 and len([1 for v in o.values() if not isinstance(v, Tensor)]) == 0
def load(path, **k):
    o = pickle.load(open(path, "rb"))
    return OrderedDict((k, Tensor._new(v)) for k, v in o.items()) if isinstance(o, dict) and len([1 for v in o.values() if not isinstance(v, np.ndarray)]) == 0 else o


# ================= torch.nn =================
nn = types.ModuleType("torch.nn")
F = types.ModuleType("torch.nn.functional")


class Parameter(Tensor):
    def __init__(self, t, requires_grad=True):
        Node.__init__(self, t.data, requires_grad)
    def __repr__(self): return "Parameter containing:\n" + Tensor.__repr__(self)


class Module:
    training = True

    def __init__(self): pass
    def __call__(self, *a, **k): return self.forward(*a, **k)
    def forward(self, *a): raise NotImplementedError(f'Module [{type(self).__name__}] is missing the required "forward" function')
    def _items(self): return [(k, v) for k, v in self.__dict__.items() if isinstance(v, (Module, Parameter))]
    def children(self): return iter([v for _, v in self._items() if isinstance(v, Module)])
    def modules(self):
        yield self
        for c in self.children(): yield from c.modules()
    def named_parameters(self, prefix=""):
        its = self._items()
        for k, v in its:
            if isinstance(v, Parameter): yield prefix + k, v
        for k, v in its:
            if isinstance(v, Module): yield from v.named_parameters(prefix + k + ".")
    def parameters(self): return (p for _, p in self.named_parameters())
    def state_dict(self): return OrderedDict((k, p.detach()) for k, p in self.named_parameters())
    def load_state_dict(self, sd):
        own = dict(self.named_parameters())
        if set(own) != set(sd): raise RuntimeError(f"Error(s) in loading state_dict for {type(self).__name__}: 이름이 달라요. 모델 {list(own)} / 파일 {list(sd)}")
        for k, p in own.items():
            if p.data.shape != sd[k].data.shape: raise RuntimeError(f"size mismatch for {k}: {sd[k].data.shape} / {p.data.shape}")
            p.data[...] = sd[k].data
        return "<All keys matched successfully>"
    def train(self, mode=True):
        for m in self.modules(): m.training = mode
        return self
    def eval(self): return self.train(False)
    def zero_grad(self):
        for p in self.parameters(): p.grad = None
    def to(self, *a): return self
    cpu = float = to
    def extra_repr(self): return ""
    def __repr__(self):
        kids = [(k, v) for k, v in self._items() if isinstance(v, Module)]
        if not kids: return f"{type(self).__name__}({self.extra_repr()})"
        return f"{type(self).__name__}(\n" + "\n".join(f"  ({k}): " + repr(v).replace("\n", "\n  ") for k, v in kids) + "\n)"


class Linear(Module):
    def __init__(self, in_features, out_features, bias=True):
        self.in_features, self.out_features = in_features, out_features
        b = 1 / np.sqrt(in_features)
        self.weight = Parameter(Tensor._new(_rng[0].uniform(-b, b, (out_features, in_features)).astype(np.float32)))
        self.bias = Parameter(Tensor._new(_rng[0].uniform(-b, b, out_features).astype(np.float32))) if bias else None
    def forward(self, x):
        if x.data.dtype != self.weight.data.dtype:
            raise RuntimeError(f"mat1 and mat2 must have the same dtype, but got {str(x.dtype).split('.')[-1]} and float32")
        y = x @ self.weight.T
        return y if self.bias is None else y + self.bias
    def extra_repr(self): return f"in_features={self.in_features}, out_features={self.out_features}, bias={self.bias is not None}"


class Embedding(Module):
    def __init__(self, num_embeddings, embedding_dim):
        self.weight = Parameter(Tensor._new(_rng[0].standard_normal((num_embeddings, embedding_dim)).astype(np.float32)))
    def forward(self, i): return self.weight[i]
    def extra_repr(self): return ", ".join(map(str, self.weight.data.shape))


class Dropout(Module):
    def __init__(self, p=0.5): self.p = p
    def forward(self, x):
        if not self.training or self.p == 0: return x
        return x * Tensor._new(((_rng[0].random(x.data.shape) >= self.p) / (1 - self.p)).astype(np.float32))
    def extra_repr(self): return f"p={self.p}, inplace=False"


def _act(name, f, *arg):
    def init(self, *a, **k): self.a = (a or tuple(k.values()) or arg)[:len(arg)]
    return type(name, (Module,), {"__init__": init, "forward": lambda self, x: f(x, *self.a)})


ReLU = _act("ReLU", lambda x: x.relu())
Sigmoid = _act("Sigmoid", lambda x: x.sigmoid())
Tanh = _act("Tanh", lambda x: x.tanh())
Softmax = _act("Softmax", lambda x, d: x.softmax(d), -1)
Flatten = _act("Flatten", lambda x: x.flatten(1))
Identity = _act("Identity", lambda x: x)


class Sequential(Module):
    def __init__(self, *ms):
        for i, m in enumerate(ms): setattr(self, str(i), m)
    def _ms(self): return [v for _, v in self._items()]
    def forward(self, x):
        for m in self._ms(): x = m(x)
        return x
    def __getitem__(self, i): return self._ms()[i]
    def __len__(self): return len(self._ms())
    def __iter__(self): return iter(self._ms())


class ModuleList(Sequential):
    def __init__(self, ms=()): Sequential.__init__(self, *ms)


def _red(x, r): return x._mean() if r == "mean" else x._sum() if r == "sum" else x
def _same(a, b, name):
    if a.data.shape != b.data.shape: raise ValueError(f"{name}: 예측 {tuple(a.data.shape)} 와 정답 {tuple(b.data.shape)} 의 모양이 달라요. view(-1, 1) 이나 squeeze(1) 로 맞춰 주세요.")
def mse_loss(a, b, reduction="mean"): _same(a, b, "MSELoss"); return _red((a - b) ** 2, reduction)
def l1_loss(a, b, reduction="mean"): _same(a, b, "L1Loss"); return _red((a - b).abs(), reduction)
def bce_logits(a, b, pos_weight=None, reduction="mean"):
    _same(a, b, "BCEWithLogitsLoss")
    if b.data.dtype.kind != "f": raise RuntimeError("result type Float can't be cast to the desired output type Long. (정답을 .float() 로 바꿔 주세요)")
    return _red(a._bce_logits(b.data, 1.0 if pos_weight is None else np.asarray(pos_weight)), reduction)
def bce(a, b, reduction="mean"):
    _same(a, b, "BCELoss")
    if (a.data < 0).any() or (a.data > 1).any(): raise RuntimeError("all elements of input should be between 0 and 1")
    c = a._clip(1e-12, 1 - 1e-7); return _red((b * c.log() + (1 - b) * (1 - c).log()) * -1, reduction)
def cross_entropy(a, y, weight=None, reduction="mean"):
    if y.data.dtype.kind == "f": raise RuntimeError("expected scalar type Long but found Float (정답을 .long() 으로 바꿔 주세요)")
    n = np.arange(len(y.data)); l = a.log_softmax(1)[n, y.data] * -1
    if weight is not None:
        w = Tensor._new(weight.data[y.data]); return (l * w)._sum() / w._sum() if reduction == "mean" else _red(l * w, reduction)
    return _red(l, reduction)


def _loss(name, f, *extra):
    def init(self, *a, **k): self.k = {**dict(zip(extra, a)), **k}
    return type(name, (Module,), {"__init__": init, "forward": lambda self, a, b: f(a, b, **self.k)})


MSELoss, L1Loss = _loss("MSELoss", mse_loss), _loss("L1Loss", l1_loss)
BCEWithLogitsLoss, BCELoss = _loss("BCEWithLogitsLoss", bce_logits), _loss("BCELoss", bce)
CrossEntropyLoss = _loss("CrossEntropyLoss", cross_entropy, "weight")
init = types.SimpleNamespace(zeros_=lambda t: (t.data.fill(0), t)[1], ones_=lambda t: (t.data.fill(1), t)[1], constant_=lambda t, v: (t.data.fill(v), t)[1])
for _k in "Module Parameter Linear Embedding Dropout ReLU Sigmoid Tanh Softmax Flatten Identity Sequential ModuleList MSELoss L1Loss BCEWithLogitsLoss BCELoss CrossEntropyLoss init".split():
    setattr(nn, _k, globals()[_k])
F.mse_loss, F.l1_loss, F.cross_entropy, F.binary_cross_entropy_with_logits, F.binary_cross_entropy = mse_loss, l1_loss, cross_entropy, bce_logits, bce
F.relu, F.sigmoid, F.tanh, F.softmax = relu, sigmoid, tanh, softmax
F.one_hot = lambda t, num_classes=-1: Tensor._new(np.eye(num_classes if num_classes > 0 else t.data.max() + 1, dtype=np.int64)[t.data])
nn.functional = F

# ================= torch.optim =================
optim = types.ModuleType("torch.optim")


class Optimizer:
    def __init__(self, params, lr, weight_decay=0.0):
        self.params = list(params)
        if not self.params: raise ValueError("optimizer got an empty parameter list")
        self.param_groups = [{"params": self.params, "lr": lr}]
        self.wd, self.st = weight_decay, {}
    def zero_grad(self, set_to_none=True):
        for p in self.params: p.grad = None if set_to_none else zeros_like(p)
    def step(self):
        for i, p in enumerate(self.params):
            if p.grad is not None:
                p.data -= self._upd(i, p, p.grad.data + (self.wd * p.data if self.wd else 0), self.param_groups[0]["lr"]).astype(p.data.dtype)


class SGD(Optimizer):
    def __init__(self, params, lr=1e-3, momentum=0.0, weight_decay=0.0):
        super().__init__(params, lr, weight_decay); self.mu = momentum
    def _upd(self, i, p, g, lr):
        if self.mu: g = self.st[i] = self.mu * self.st[i] + g if i in self.st else g
        return lr * g


class Adam(Optimizer):
    decoupled = False
    def __init__(self, params, lr=1e-3, betas=(0.9, 0.999), eps=1e-8, weight_decay=0.0):
        super().__init__(params, lr, 0.0 if self.decoupled else weight_decay); self.b, self.eps, self.wd2 = betas, eps, weight_decay if self.decoupled else 0.0
    def _upd(self, i, p, g, lr):
        m, v, t = self.st.get(i, (0.0, 0.0, 0)); t += 1
        m = self.b[0] * m + (1 - self.b[0]) * g; v = self.b[1] * v + (1 - self.b[1]) * g * g
        self.st[i] = (m, v, t)
        return lr * (m / (1 - self.b[0] ** t)) / (np.sqrt(v / (1 - self.b[1] ** t)) + self.eps) + lr * self.wd2 * p.data


class AdamW(Adam):
    decoupled = True
    def __init__(self, params, lr=1e-3, betas=(0.9, 0.999), eps=1e-8, weight_decay=0.01): super().__init__(params, lr, betas, eps, weight_decay)


optim.SGD, optim.Adam, optim.AdamW = SGD, Adam, AdamW

# ================= torch.utils.data =================
utils = types.ModuleType("torch.utils")
_data = types.ModuleType("torch.utils.data")


class Dataset: pass


class TensorDataset(Dataset):
    def __init__(self, *ts):
        if len({len(t) for t in ts}) != 1: raise AssertionError("Size mismatch between tensors")
        self.tensors = ts
    def __len__(self): return len(self.tensors[0])
    def __getitem__(self, i): return tuple(t[i] for t in self.tensors)


class Subset(Dataset):
    def __init__(self, ds, idx): self.dataset, self.indices = ds, list(idx)
    def __len__(self): return len(self.indices)
    def __getitem__(self, i): return self.dataset[self.indices[i]]


def random_split(ds, lengths):
    n = len(ds)
    if not isinstance(lengths[0], _int):
        k = [_int(n * f) for f in lengths]
        for i in range(n - k[0] - __import__("builtins").sum(k[1:])): k[i % len(k)] += 1
        lengths = k
    order, out, s = _rng[0].permutation(n), [], 0
    for k in lengths: out.append(Subset(ds, order[s:s + k].tolist())); s += k
    return out


class DataLoader:
    def __init__(self, dataset, batch_size=1, shuffle=False, drop_last=False, **k):
        self.dataset, self.batch_size, self.shuffle, self.drop_last = dataset, batch_size, shuffle, drop_last
    def __len__(self): n = len(self.dataset); return n // self.batch_size if self.drop_last else -(-n // self.batch_size)
    def __iter__(self):
        n = len(self.dataset); order = _rng[0].permutation(n).tolist() if self.shuffle else list(range(n))
        for b in range(len(self)):
            rows = [self.dataset[i] for i in order[b * self.batch_size:(b + 1) * self.batch_size]]
            put = lambda c: stack(c) if isinstance(c[0], Tensor) else tensor(np.array(c))
            yield [put(c) for c in zip(*rows)] if isinstance(rows[0], (tuple, list)) else put(rows)


_data.Dataset, _data.TensorDataset, _data.DataLoader, _data.Subset, _data.random_split = Dataset, TensorDataset, DataLoader, Subset, random_split
utils.data = _data
for _m in (nn, F, optim, utils, _data): sys.modules[_m.__name__] = _m


def _missing(where):
    def f(name):
        if name.startswith("__"): raise AttributeError(name)
        raise AttributeError(f"{where}.{name} 은(는) 연습용 엔진에 없는 기능이에요. 철자가 맞는지 보고, 맞다면 다른 방법으로 풀어 주세요.")
    return f


__getattr__ = _missing("torch")
for _m in (nn, F, optim, _data): _m.__getattr__ = _missing(_m.__name__)
