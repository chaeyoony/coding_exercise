"""연습용 자동 미분 엔진. 진짜 PyTorch/TensorFlow 는 브라우저에서 돌지 않아서, 자주 쓰는 문법만 NumPy 로 같은 결과가 나오게 만들었다."""
import numpy as np

_grad = [True]


def fix(a, *src):
    """실수 결과는 float32 로 맞춘다 (진짜 라이브러리의 기본). 입력에 float64 가 있을 때만 그대로 둔다."""
    a = np.asarray(a)
    if a.dtype == np.float64 and not any(getattr(s, "dtype", None) == np.float64 for s in src):
        a = a.astype(np.float32)
    return a


def wide(a):
    """브라우저 파이썬은 정수 기본형이 int32 라서, 보통 컴퓨터처럼 int64 로 맞춘다."""
    a = np.asarray(a)
    return a.astype(np.int64) if a.dtype == np.int32 and np.dtype(int) == np.int32 else a


def shrink(g, shape):
    """브로드캐스팅으로 늘어난 만큼 기울기를 다시 합친다."""
    while g.ndim > len(shape):
        g = g.sum(axis=0)
    for i, n in enumerate(shape):
        if n == 1 and g.shape[i] != 1:
            g = g.sum(axis=i, keepdims=True)
    return g


class Node:
    __array_priority__ = 1000

    def __init__(self, data, requires_grad=False, prev=()):
        self.data, self.requires_grad, self._prev = np.asarray(data), requires_grad, prev

    @classmethod
    def _new(cls, data, prev=()):
        on = _grad[0] and any(p.requires_grad for p, _ in prev)
        n = cls._plain()
        t = n.__new__(n)
        Node.__init__(t, data, on, tuple((p, f) for p, f in prev if p.requires_grad) if on else ())
        t._extra()
        return t

    @classmethod
    def _plain(cls):
        return cls

    def _extra(self):
        pass

    def _wrap(self, o):
        if isinstance(o, Node):
            return o
        if isinstance(o, (int, float, bool)):
            return self._new(np.asarray(o, dtype=np.result_type(self.data.dtype, o) if self.data.dtype.kind == "f" else None)) if not (self.data.dtype.kind in "iub" and isinstance(o, float)) else self._new(np.float32(o) * np.ones((), np.float32))
        return self._new(fix(np.asarray(o)))

    def _bin(self, o, f, ga, gb, swap=False):
        a, b = self, self._wrap(o)
        if swap:
            a, b = b, a
        x, y = a.data, b.data
        r = fix(f(x, y), x, y)
        return self._new(r, [(a, lambda g: shrink(ga(g, x, y), x.shape)), (b, lambda g: shrink(gb(g, x, y), y.shape))])

    def __add__(self, o): return self._bin(o, np.add, lambda g, x, y: g, lambda g, x, y: g)
    __radd__ = __add__
    def __sub__(self, o): return self._bin(o, np.subtract, lambda g, x, y: g, lambda g, x, y: -g)
    def __rsub__(self, o): return self._bin(o, np.subtract, lambda g, x, y: g, lambda g, x, y: -g, True)
    def __mul__(self, o): return self._bin(o, np.multiply, lambda g, x, y: g * y, lambda g, x, y: g * x)
    __rmul__ = __mul__
    def __truediv__(self, o): return self._bin(o, np.true_divide, lambda g, x, y: g / y, lambda g, x, y: -g * x / y ** 2)
    def __rtruediv__(self, o): return self._bin(o, np.true_divide, lambda g, x, y: g / y, lambda g, x, y: -g * x / y ** 2, True)
    def __neg__(self): return self * -1

    def __pow__(self, k):
        k = k.data if isinstance(k, Node) else k
        x = self.data
        return self._new(fix(x ** k, x), [(self, lambda g: g * k * x ** (k - 1))])

    def __floordiv__(self, o): return self._new(self.data // self._wrap(o).data)
    def __mod__(self, o): return self._new(self.data % self._wrap(o).data)

    def matmul(self, o):
        o = self._wrap(o)
        x, y = self.data, o.data
        if x.shape[-1] != y.shape[0 if y.ndim == 1 else -2]:
            raise RuntimeError(self._shape_msg(x, y))
        return self._new(fix(x @ y, x, y), [
            (self, lambda g: shrink(np.outer(g, y) if x.ndim == 2 and y.ndim == 1 else g @ np.swapaxes(y, -1, -2) if y.ndim > 1 else g * y, x.shape)),
            (o, lambda g: shrink(np.swapaxes(x, -1, -2) @ g if x.ndim > 1 else np.outer(x, g) if y.ndim > 1 else g * x, y.shape))])

    @staticmethod
    def _shape_msg(x, y):
        s = lambda a: "x".join(map(str, a.shape))
        return f"mat1 and mat2 shapes cannot be multiplied ({s(x)} and {s(y)})"

    __matmul__ = matmul
    def __rmatmul__(self, o): return self._wrap(o).matmul(self)

    def _cmp(self, o, f): return self._new(f(self.data, self._wrap(o).data))
    def __eq__(self, o): return self._cmp(o, np.equal)
    def __ne__(self, o): return self._cmp(o, np.not_equal)
    def __lt__(self, o): return self._cmp(o, np.less)
    def __le__(self, o): return self._cmp(o, np.less_equal)
    def __gt__(self, o): return self._cmp(o, np.greater)
    def __ge__(self, o): return self._cmp(o, np.greater_equal)
    def __and__(self, o): return self._cmp(o, np.logical_and if self.data.dtype == bool else np.bitwise_and)
    def __or__(self, o): return self._cmp(o, np.logical_or if self.data.dtype == bool else np.bitwise_or)
    def __invert__(self): return self._new(~self.data)
    __hash__ = object.__hash__

    def __getitem__(self, k):
        un = lambda i: i.data if isinstance(i, Node) else i
        k = tuple(un(i) for i in k) if isinstance(k, tuple) else un(k)
        x = self.data

        def back(g):
            z = np.zeros_like(x)
            np.add.at(z, k, g)
            return z
        return self._new(np.asarray(x[k]), [(self, back)])

    def __len__(self):
        if not self.data.shape:
            raise TypeError("len() of a 0-d tensor")
        return len(self.data)
    def __iter__(self): return (self[i] for i in range(len(self)))
    def __float__(self): return float(self.data)
    def __int__(self): return int(self.data)
    def __index__(self): return int(self.data)
    def __bool__(self): return bool(self.data)
    def __array__(self, dtype=None, copy=None): return np.array(self.data, dtype=dtype)
    def __round__(self, n=0): return round(float(self), n)
    def __format__(self, s): return format(self.data.item(), s) if not self.data.shape else str(self)

    # ---- 모양 / 모으기 / 원소별 함수 ----
    def _reshape(self, shape):
        x = self.data
        return self._new(x.reshape(shape), [(self, lambda g: g.reshape(x.shape))])

    def _axes(self, axes):
        inv = np.argsort(axes)
        return self._new(self.data.transpose(axes), [(self, lambda g: g.transpose(inv))])

    def _sum(self, axis=None, keep=False):
        x = self.data
        return self._new(np.asarray(x.sum(axis=axis, keepdims=keep), dtype=x.dtype if x.dtype.kind == "f" else np.int64),
                         [(self, lambda g: np.broadcast_to(g if keep or axis is None else np.expand_dims(g, axis), x.shape))])

    def _mean(self, axis=None, keep=False):
        x = self.data
        n = x.size if axis is None else np.prod([x.shape[a] for a in np.atleast_1d(axis)])
        return self._sum(axis, keep) / float(n)

    def _maxval(self, axis=None, keep=False, f=np.max):
        x = self.data
        m = f(x, axis=axis, keepdims=True)
        hit = x == m
        w = hit / hit.sum(axis=axis, keepdims=True)
        out = m if keep else (m.reshape(()) if axis is None else np.squeeze(m, axis))
        return self._new(np.asarray(out), [(self, lambda g: (g if keep or axis is None else np.expand_dims(g, axis)) * w)])

    def _map(self, y, d):
        x = self.data
        return self._new(fix(y, x), [(self, lambda g: g * d)])

    def exp(self):
        y = np.exp(self.data); return self._map(y, y)
    def log(self):
        with np.errstate(divide="ignore", invalid="ignore"):
            return self._map(np.log(self.data), 1 / np.where(self.data == 0, 1e-38, self.data))
    def sqrt(self):
        y = np.sqrt(self.data); return self._map(y, 0.5 / np.where(y == 0, 1e-38, y))
    def abs(self): return self._map(np.abs(self.data), np.sign(self.data))
    __abs__ = abs
    def relu(self): return self._map(np.maximum(self.data, 0), (self.data > 0).astype(np.float32))
    def tanh(self):
        y = np.tanh(self.data); return self._map(y, 1 - y ** 2)
    def sigmoid(self):
        y = 1 / (1 + np.exp(-np.clip(self.data, -80, 80))); return self._map(y, y * (1 - y))
    def _clip(self, lo, hi):
        x = self.data
        return self._map(np.clip(x, lo, hi), ((x >= (-np.inf if lo is None else lo)) & (x <= (np.inf if hi is None else hi))).astype(np.float32))

    def _softmax(self, axis=-1):
        z = self.data - self.data.max(axis=axis, keepdims=True)
        p = np.exp(z); p = p / p.sum(axis=axis, keepdims=True)
        return self._new(fix(p, self.data), [(self, lambda g: p * (g - (g * p).sum(axis=axis, keepdims=True)))])

    def _logsoftmax(self, axis=-1):
        z = self.data - self.data.max(axis=axis, keepdims=True)
        lp = z - np.log(np.exp(z).sum(axis=axis, keepdims=True))
        p = np.exp(lp)
        return self._new(fix(lp, self.data), [(self, lambda g: g - p * g.sum(axis=axis, keepdims=True))])

    def _bce_logits(self, y, w=1.0):
        """max(z,0) - z*y + log(1+exp(-|z|)) : 큰 값에서도 안전한 이진 크로스 엔트로피. w 는 양성 쪽 무게."""
        z, y = self.data, np.asarray(y)
        s = 1 / (1 + np.exp(-np.clip(z, -80, 80)))
        soft = np.log1p(np.exp(-np.abs(z))) + np.maximum(-z, 0)
        k = 1 + (w - 1) * y
        return self._new(fix((1 - y) * z + k * soft, z), [(self, lambda g: g * ((1 - y) + k * (s - 1)))])


def grads(root, seed=None):
    """root 에서 거꾸로 기울기를 흘려 {마디 id: (마디, 기울기)} 를 돌려준다."""
    order, seen, stack = [], set(), [(root, False)]
    while stack:
        n, done = stack.pop()
        if done:
            order.append(n)
        elif id(n) not in seen:
            seen.add(id(n))
            stack.append((n, True))
            stack += [(p, False) for p, _ in n._prev]
    g = {id(root): np.ones_like(root.data) if seed is None else seed}
    for n in reversed(order):
        for p, f in n._prev:
            d = f(g[id(n)])
            g[id(p)] = g[id(p)] + d if id(p) in g else d
    return {id(n): (n, g[id(n)]) for n in order}


class no_grad:
    def __enter__(self):
        self.old, _grad[0] = _grad[0], False
        return self

    def __exit__(self, *a):
        _grad[0] = self.old

    def __call__(self, f):
        def run(*a, **k):
            with no_grad():
                return f(*a, **k)
        return run
