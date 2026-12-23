"""연습용 TensorFlow + Keras. 자주 쓰는 문법만 진짜와 같게 동작한다 (난수로 정해지는 값은 진짜와 다르다)."""
import sys, types
import numpy as np
from lite_core import Node, grads, fix, wide, no_grad

__version__ = "연습용"
_rng = [np.random.default_rng()]


class DType:
    def __init__(self, name, np_): self.name, self.np = name, np_
    def __repr__(self): return f"tf.{self.name}"
    def __str__(self): return f"<dtype: '{self.name}'>"
    def __eq__(self, o): return getattr(o, "name", o) == self.name
    __hash__ = object.__hash__


float32, float64, int32, int64, bool = DType("float32", np.float32), DType("float64", np.float64), DType("int32", np.int32), DType("int64", np.int64), DType("bool", np.bool_)
string = DType("string", np.str_)
_DT = {np.dtype(d.np): d for d in (float32, float64, int32, int64, bool)}


class TensorShape(tuple):
    def __repr__(self): return "(" + ", ".join(map(str, self)) + ("," if len(self) == 1 else "") + ")"
    def as_list(self): return list(self)


class Tensor(Node):
    @classmethod
    def _plain(cls): return Tensor
    shape = property(lambda s: TensorShape(s.data.shape))
    dtype = property(lambda s: _DT.get(s.data.dtype, s.data.dtype))
    ndim = property(lambda s: s.data.ndim)
    def numpy(self): return self.data if self.data.shape else self.data[()]
    def _check(self, o):
        if isinstance(o, Node) and o.data.dtype != self.data.dtype:
            raise TypeError(f"cannot compute as input #1 was expected to be a {self.dtype.name} tensor but is a {o.dtype.name} tensor (tf.cast 로 자료형을 맞춰 주세요)")
        if self.data.dtype.kind == "i" and isinstance(o, float): raise TypeError(f"Cannot convert {o} to EagerTensor of dtype {self.dtype.name}")
    def _bin(self, o, *a, **k):
        self._check(o)
        return super()._bin(o, *a, **k)
    def matmul(self, o): self._check(o); return super().matmul(o)
    __matmul__ = matmul
    @staticmethod
    def _shape_msg(x, y): return f"Matrix size-incompatible: In[0]: {list(x.shape)}, In[1]: {list(y.shape)}"
    def __repr__(self): return f"<tf.Tensor: shape={self.shape}, dtype={self.dtype.name if isinstance(self.dtype, DType) else self.dtype}, numpy={self.data!r}>"
    def __str__(self): return f"tf.Tensor({chr(10) if self.data.ndim > 1 else ''}{self.data}, shape={self.shape}, dtype={self.dtype.name if isinstance(self.dtype, DType) else self.dtype})"


def convert_to_tensor(x, dtype=None):
    if isinstance(x, Node):
        return x if dtype is None else cast(x, dtype)
    a = np.array(x) if not isinstance(x, (list, tuple)) else np.array([i.data if isinstance(i, Node) else i for i in x])
    if dtype is not None: a = a.astype(_dt(dtype))
    elif isinstance(x, (np.ndarray, np.generic)): a = wide(a)
    else: a = a.astype({"f": np.float32, "i": np.int32}.get(a.dtype.kind, a.dtype))
    return Tensor._new(a)
def _dt(d): return d.np if isinstance(d, DType) else np.dtype(d)
def constant(x, dtype=None, shape=None): t = convert_to_tensor(x, dtype); return t if shape is None else reshape(t, shape)
_t = convert_to_tensor


class Variable(Tensor):
    def __init__(self, v, trainable=True, dtype=None, name=None):
        d = _t(v, dtype).data
        Node.__init__(self, np.array(d), trainable and d.dtype.kind == "f")
        self.name = name or "Variable"
    trainable = property(lambda s: s.requires_grad)
    def assign(self, v): self.data[...] = np.asarray(v); return self
    def assign_add(self, v): self.data += np.asarray(v).astype(self.data.dtype); return self
    def assign_sub(self, v): self.data -= np.asarray(v).astype(self.data.dtype); return self
    def __repr__(self): return f"<tf.Variable '{self.name}:0' shape={self.shape} dtype={self.dtype.name}, numpy={self.data!r}>"
    __str__ = __repr__


class GradientTape:
    def __init__(self, persistent=False): self.persistent, self.used = persistent, False
    def __enter__(self): return self
    def __exit__(self, *a): pass
    def watch(self, t): t.requires_grad = True
    def gradient(self, y, xs):
        if self.used and not self.persistent: raise RuntimeError("A non-persistent GradientTape can only be used to compute one set of gradients (or jacobians)")
        self.used = True
        g = grads(y)
        one = lambda x: Tensor._new(np.asarray(g[id(x)][1], dtype=x.data.dtype).reshape(x.data.shape)) if id(x) in g and x.requires_grad else None
        return [one(x) for x in xs] if isinstance(xs, (list, tuple)) else one(xs)


def cast(x, dtype):
    x = _t(x); d = _dt(dtype)
    return Tensor._new(x.data.astype(d), [(x, lambda g: g.astype(x.data.dtype))] if d in (np.float32, np.float64) else [])
def reshape(x, shape): return _t(x)._reshape(tuple(shape))
def transpose(x): x = _t(x); return x._axes(tuple(range(x.data.ndim))[::-1])
def expand_dims(x, axis): x = _t(x); return x._reshape(np.expand_dims(x.data, axis).shape)
def squeeze(x, axis=None): x = _t(x); return x._reshape(np.squeeze(x.data, axis).shape)
def matmul(a, b): return _t(a).matmul(_t(b))
def reduce_sum(x, axis=None, keepdims=False):
    x = _t(x); r = x._sum(axis, keepdims); r.data = r.data.astype(x.data.dtype); return r
def reduce_mean(x, axis=None, keepdims=False):
    x = _t(x)
    if x.data.dtype.kind == "i": return Tensor._new(np.asarray(x.data.sum(axis=axis, keepdims=keepdims) // (x.data.size if axis is None else x.data.shape[axis])).astype(x.data.dtype))
    return x._mean(axis, keepdims)
def reduce_max(x, axis=None, keepdims=False): return _t(x)._maxval(axis, keepdims)
def reduce_min(x, axis=None, keepdims=False): return _t(x)._maxval(axis, keepdims, np.min)
def argmax(x, axis=None): return Tensor._new(wide(np.argmax(_t(x).data, axis=0 if axis is None else axis)))
def square(x): x = _t(x); return x * x
def sqrt(x): return _t(x).sqrt()
def exp(x): return _t(x).exp()
def abs(x): return _t(x).abs()
def zeros(s, dtype=float32): return Tensor._new(np.zeros(s, _dt(dtype)))
def ones(s, dtype=float32): return Tensor._new(np.ones(s, _dt(dtype)))
def range(*a): r = np.arange(*a); return Tensor._new(r.astype(np.float32 if r.dtype.kind == "f" else np.int32))
def eye(n): return Tensor._new(np.eye(n, dtype=np.float32))
def equal(a, b): return _t(a) == _t(b)
def where(c, a, b): return Tensor._new(fix(np.where(np.asarray(c), np.asarray(a), np.asarray(b))))
def one_hot(i, depth): return Tensor._new(np.eye(depth, dtype=np.float32)[np.asarray(i)])
def concat(ts, axis):
    ts = [_t(t) for t in ts]; cuts = np.cumsum([t.data.shape[axis] for t in ts])[:-1]
    return Tensor._new(np.concatenate([t.data for t in ts], axis=axis), [(t, lambda g, i=i: np.split(g, cuts, axis=axis)[i]) for i, t in enumerate(ts)])
def stack(ts, axis=0): return concat([expand_dims(t, axis) for t in ts], axis)
math = types.SimpleNamespace(log=lambda x: _t(x).log(), exp=exp, sqrt=sqrt, square=square, reduce_mean=reduce_mean, reduce_sum=reduce_sum, abs=abs)
nn = types.SimpleNamespace(relu=lambda x: _t(x).relu(), sigmoid=lambda x: _t(x).sigmoid(), softmax=lambda x, axis=-1: _t(x)._softmax(axis), tanh=lambda x: _t(x).tanh())
random = types.SimpleNamespace(set_seed=lambda s: _rng.__setitem__(0, np.random.default_rng(s)), normal=lambda shape, mean=0.0, stddev=1.0: Tensor._new(_rng[0].normal(mean, stddev, shape).astype(np.float32)), uniform=lambda shape, minval=0.0, maxval=1.0: Tensor._new(_rng[0].uniform(minval, maxval, shape).astype(np.float32)))
_range = __import__("builtins").range


# ================= tf.data =================
class _DS:
    AUTOTUNE = -1
    def __init__(self, gen, n): self._gen, self._n = gen, n
    @staticmethod
    def from_tensor_slices(x):
        if isinstance(x, tuple):
            ts = [_t(i) for i in x]; return _DS(lambda: (tuple(t[i] for t in ts) for i in _range(len(ts[0]))), len(ts[0]))
        t = _t(x); return _DS(lambda: (t[i] for i in _range(len(t))), len(t))
    @staticmethod
    def range(n): return _DS.from_tensor_slices(np.arange(n))
    def __iter__(self): return self._gen()
    def __len__(self): return self._n
    def map(self, f, **k): return _DS(lambda: (f(*r) if isinstance(r, tuple) else f(r) for r in self._gen()), self._n)
    def filter(self, f): return _DS(lambda: (r for r in self._gen() if __import__("builtins").bool(f(*r) if isinstance(r, tuple) else f(r))), self._n)
    def shuffle(self, buffer_size, seed=None):
        def g():
            r = list(self._gen()); return iter([r[i] for i in (np.random.default_rng(seed) if seed is not None else _rng[0]).permutation(len(r))])
        return _DS(g, self._n)
    def batch(self, k, drop_remainder=False):
        def g():
            r = list(self._gen())
            for i in _range(0, len(r), k):
                b = r[i:i + k]
                if drop_remainder and len(b) < k: return
                yield tuple(stack(c) for c in zip(*b)) if isinstance(b[0], tuple) else stack(b)
        return _DS(g, self._n // k if drop_remainder else -(-self._n // k))
    def take(self, k): return _DS(lambda: (r for _, r in zip(_range(k), self._gen())), min(k, self._n))
    def prefetch(self, *a): return self
    def cache(self): return self
    def as_numpy_iterator(self): return (tuple(i.numpy() for i in r) if isinstance(r, tuple) else r.numpy() for r in self._gen())


data = types.ModuleType("tensorflow.data"); data.Dataset = _DS; data.AUTOTUNE = -1

# ================= Keras =================
_ACT = {None: lambda x: x, "linear": lambda x: x, "relu": nn.relu, "sigmoid": nn.sigmoid, "tanh": nn.tanh, "softmax": nn.softmax}


class Layer:
    built, _count = False, {}
    def __init__(self, name=None, **k):
        base = type(self).__name__.lower(); Layer._count[base] = Layer._count.get(base, -1) + 1
        self.name = name or base + (f"_{Layer._count[base]}" if Layer._count[base] else ""); self.w = []; self.input_shape_ = k.get("input_shape")
    def build(self, shape): pass
    def out(self, shape): return shape
    def __call__(self, x, training=False):
        x = _t(x); x = cast(x, float32) if x.data.dtype != np.float32 else x
        if not self.built: self.build(x.data.shape); self.built = True
        return self.call(x, training)
    weights = property(lambda s: s.w)
    trainable_variables = trainable_weights = property(lambda s: [w for w in s.w if w.trainable])
    def get_weights(self): return [w.data.copy() for w in self.w]
    def set_weights(self, ws):
        if len(ws) != len(self.w): raise ValueError(f"You called `set_weights(weights)` on layer '{self.name}' with a weight list of length {len(ws)}, but the layer was expecting {len(self.w)} weights.")
        for v, w in zip(self.w, ws):
            w = np.asarray(w)
            if w.shape != v.data.shape: raise ValueError(f"Layer {self.name} weight shape {v.data.shape} is not compatible with provided weight shape {w.shape}.")
            v.assign(w)
    def count_params(self): return int(__import__("builtins").sum(w.data.size for w in self.w))


class Dense(Layer):
    def __init__(self, units, activation=None, use_bias=True, kernel_initializer="glorot_uniform", bias_initializer="zeros", kernel_regularizer=None, **k):
        super().__init__(**k); self.units, self.act, self.use_bias, self.ki, self.reg = units, activation if callable(activation) else _ACT[activation], use_bias, kernel_initializer, kernel_regularizer
    def build(self, shape):
        n = shape[-1]; lim = np.sqrt(6 / (n + self.units))
        k = {"zeros": np.zeros, "ones": np.ones}.get(self.ki, lambda s: _rng[0].uniform(-lim, lim, s))((n, self.units))
        self.kernel = Variable(k.astype(np.float32), name="kernel"); self.w = [self.kernel]
        if self.use_bias: self.bias = Variable(np.zeros(self.units, np.float32), name="bias"); self.w.append(self.bias)
    def out(self, shape): return shape[:-1] + (self.units,)
    def call(self, x, training):
        if x.data.shape[-1] != self.kernel.data.shape[0]: raise ValueError(f'Input 0 of layer "{self.name}" is incompatible with the layer: expected axis -1 of input shape to have value {self.kernel.data.shape[0]}, but received input with shape {x.data.shape}')
        y = x @ self.kernel
        return self.act(y + self.bias if self.use_bias else y)


class Dropout(Layer):
    def __init__(self, rate, **k): super().__init__(**k); self.rate = rate
    def call(self, x, training): return x * Tensor._new(((_rng[0].random(x.data.shape) >= self.rate) / (1 - self.rate)).astype(np.float32)) if training and self.rate else x


class Flatten(Layer):
    def out(self, shape): return (shape[0], int(np.prod(shape[1:])))
    def call(self, x, training): return x._reshape((x.data.shape[0], -1))


class Activation(Layer):
    def __init__(self, a, **k): super().__init__(**k); self.act = _ACT[a]
    def call(self, x, training): return self.act(x)


class ReLU(Activation):
    def __init__(self, **k): super().__init__("relu", **k)


class Normalization(Layer):
    def __init__(self, axis=-1, **k): super().__init__(**k); self.mean, self.sd = 0.0, 1.0
    def adapt(self, x): x = np.asarray(x, dtype=np.float32); self.mean, self.sd = x.mean(axis=0, keepdims=True), np.maximum(x.std(axis=0, keepdims=True), 1e-7)
    def call(self, x, training): return Tensor._new((x.data - self.mean) / self.sd).__add__(0.0) if not x.requires_grad else (x - self.mean) / self.sd


class Embedding(Layer):
    def __init__(self, input_dim, output_dim, **k): super().__init__(**k); self.dims = (input_dim, output_dim)
    def build(self, shape): self.w = [Variable(_rng[0].uniform(-0.05, 0.05, self.dims).astype(np.float32), name="embeddings")]
    def out(self, shape): return shape + (self.dims[1],)
    def call(self, x, training): return self.w[0][x.data.astype(int)]


class Input:
    def __init__(self, shape, **k): self.shape = (None,) + tuple(shape)


def _bce(y, p, logits=False):
    if logits: return p._bce_logits(y).__mul__(1.0)._mean(-1)
    c = p._clip(1e-7, 1 - 1e-7); y = y.astype(np.float32)
    return (c.log() * y + (1.0 - c).log() * (1 - y))._mean(-1) * -1.0
def _shape_like(y, p):
    y = np.asarray(y, dtype=np.float32); return y.reshape(p.data.shape) if y.size == p.data.size else y
def _pick(lp, y): y = np.asarray(y).astype(int).reshape(-1); return lp[np.arange(len(y)), y] * -1.0
_LOSS = {
    "mse": lambda y, p: ((p - _shape_like(y, p)) ** 2)._mean(-1), "mae": lambda y, p: (p - _shape_like(y, p)).abs()._mean(-1),
    "binary_crossentropy": lambda y, p: _bce(_shape_like(y, p), p),
    "sparse_categorical_crossentropy": lambda y, p: _pick(p._clip(1e-7, 1 - 1e-7).log(), y),
    "categorical_crossentropy": lambda y, p: (p._clip(1e-7, 1 - 1e-7).log() * np.asarray(y, np.float32))._sum(-1) * -1.0,
}
_LOSS["mean_squared_error"], _LOSS["mean_absolute_error"] = _LOSS["mse"], _LOSS["mae"]


class _LossObj:
    def __init__(self, f, flog=None):
        self.f, self.flog = f, flog
    def __call__(self, from_logits=False, **k):
        f = self.flog if from_logits else self.f
        o = lambda y, p: f(y.data if isinstance(y, Node) else y, _t(p))._mean()
        o.per_row = f
        return o


losses = types.SimpleNamespace(MeanSquaredError=_LossObj(_LOSS["mse"]), MeanAbsoluteError=_LossObj(_LOSS["mae"]),
    BinaryCrossentropy=_LossObj(_LOSS["binary_crossentropy"], lambda y, p: _bce(_shape_like(y, p), p, True)),
    SparseCategoricalCrossentropy=_LossObj(_LOSS["sparse_categorical_crossentropy"], lambda y, p: _pick(p._logsoftmax(-1), y)),
    CategoricalCrossentropy=_LossObj(_LOSS["categorical_crossentropy"], lambda y, p: (p._logsoftmax(-1) * np.asarray(y, np.float32))._sum(-1) * -1.0))


class _Opt:
    def __init__(self, learning_rate): self.learning_rate, self.st, self.t = learning_rate, {}, 0
    def apply_gradients(self, gv):
        self.t += 1
        for g, v in gv:
            if g is not None: v.data -= np.asarray(self._upd(id(v), g.data)).astype(v.data.dtype)


class SGD(_Opt):
    def __init__(self, learning_rate=0.01, momentum=0.0): super().__init__(learning_rate); self.mu = momentum
    def _upd(self, i, g):
        if not self.mu: return self.learning_rate * g
        self.st[i] = self.mu * self.st.get(i, 0.0) + self.learning_rate * g; return self.st[i]


class Adam(_Opt):
    def __init__(self, learning_rate=0.001, beta_1=0.9, beta_2=0.999, epsilon=1e-7): super().__init__(learning_rate); self.b, self.e = (beta_1, beta_2), epsilon
    def _upd(self, i, g):
        m, v = self.st.get(i, (0.0, 0.0)); m = m + (g - m) * (1 - self.b[0]); v = v + (g * g - v) * (1 - self.b[1]); self.st[i] = (m, v)
        return self.learning_rate * np.sqrt(1 - self.b[1] ** self.t) / (1 - self.b[0] ** self.t) * m / (np.sqrt(v) + self.e)


class Callback:
    model = None
    def on_epoch_end(self, epoch, logs=None): pass


class EarlyStopping(Callback):
    def __init__(self, monitor="val_loss", patience=0, min_delta=0, restore_best_weights=False, mode="auto", verbose=0):
        self.m, self.p, self.d, self.r, self.up = monitor, patience, min_delta, restore_best_weights, mode == "max" or (mode == "auto" and "acc" in monitor)
        self.best, self.wait, self.w, self.stopped_epoch = None, 0, None, 0
    def on_epoch_end(self, epoch, logs=None):
        v = logs[self.m] * (-1 if self.up else 1)
        if self.best is None or v < self.best - self.d: self.best, self.wait, self.w = v, 0, self.model.get_weights(); return
        self.wait += 1
        if self.wait >= self.p and epoch > 0:
            self.model.stop_training, self.stopped_epoch = True, epoch
            if self.r: self.model.set_weights(self.w)


class History:
    def __init__(self): self.history, self.epoch = {}, []


class Sequential:
    def __init__(self, layers=None, name="sequential"):
        self.layers, self.name, self._shape = [], name, None; self.stop_training = False
        for l in layers or []: self.add(l)
    def add(self, l):
        if isinstance(l, Input): self._shape = l.shape; return
        if l.input_shape_ and not self.layers: self._shape = (None,) + tuple(l.input_shape_)
        self.layers.append(l)
        if self._shape:
            if not l.built: l.build(self._shape); l.built = True
            self._shape = l.out(self._shape)
    def __call__(self, x, training=False):
        for l in self.layers: x = l(x, training)
        return _t(x)
    weights = property(lambda s: [w for l in s.layers for w in l.w])
    trainable_variables = trainable_weights = property(lambda s: [w for w in s.weights if w.trainable])
    def get_weights(self): return [w.data.copy() for w in self.weights]
    def set_weights(self, ws):
        for v, w in zip(self.weights, ws): v.assign(w)
    def count_params(self): return int(__import__("builtins").sum(l.count_params() for l in self.layers))
    def summary(self):
        print(f'Model: "{self.name}"'); s = None
        for l in self.layers:
            print(f" {l.name} ({type(l).__name__})".ljust(32), f"params: {l.count_params()}")
        print(f" Total params: {self.count_params()}")
    def compile(self, optimizer="rmsprop", loss=None, metrics=None):
        self.optimizer = {"adam": Adam, "sgd": SGD}[optimizer.lower()]() if isinstance(optimizer, str) else optimizer
        self._loss = _LOSS[loss] if isinstance(loss, str) else loss.per_row; self._sparse = isinstance(loss, str) and "sparse" in loss
        self._metrics = list(metrics or [])
    def _metric(self, m, y, p):
        y = np.asarray(y)
        if m in ("accuracy", "acc"):
            if p.shape[-1] == 1: return ((p.reshape(-1) > 0.5) == (y.reshape(-1) > 0.5)).mean()
            return (p.argmax(-1) == (y.argmax(-1) if y.ndim > 1 and y.shape[-1] > 1 else y.reshape(-1))).mean()
        if m in ("mae", "mean_absolute_error"): return np.abs(p - _shape_like(y, _t(p))).mean()
        if m in ("mse", "mean_squared_error"): return ((p - _shape_like(y, _t(p))) ** 2).mean()
        raise ValueError(f"연습용 엔진에는 없는 지표예요: {m}")
    def fit(self, x=None, y=None, batch_size=32, epochs=1, verbose=1, validation_data=None, validation_split=0.0, callbacks=None, shuffle=True):
        if not hasattr(self, "_loss"): raise ValueError("You must call `compile()` before using the model.")
        ds = x if isinstance(x, _DS) else None
        if ds is None:
            x, y = np.asarray(x), np.asarray(y)
            if len(x) != len(y): raise ValueError(f"Data cardinality is ambiguous. 'x' sizes: {len(x)}, 'y' sizes: {len(y)}")
            if validation_split: k = int(len(x) * (1 - validation_split)); validation_data, x, y = (x[k:], y[k:]), x[:k], y[:k]
        h = History(); self.stop_training = False
        for c in callbacks or []: c.model = self
        for ep in _range(epochs):
            tot, n = {}, 0
            order = _rng[0].permutation(len(x)) if ds is None and shuffle else None if ds is not None else np.arange(len(x))
            for xb, yb in (((np.asarray(a), np.asarray(b)) for a, b in ds) if ds is not None else ((x[order[i:i + batch_size]], y[order[i:i + batch_size]]) for i in _range(0, len(x), batch_size))):
                p = self(xb, training=True); l = self._loss(yb, p)._mean(); vs = self.trainable_variables; g = grads(l)
                self.optimizer.apply_gradients([(Tensor._new(np.asarray(g[id(v)][1])) if id(v) in g else None, v) for v in vs])
                k = len(xb); n += k
                for m, val in [("loss", float(l))] + [(m, self._metric(m, yb, p.data)) for m in self._metrics]: tot[m] = tot.get(m, 0.0) + float(val) * k
            logs = {m: v / n for m, v in tot.items()}
            if validation_data is not None:
                e = self.evaluate(*(validation_data if isinstance(validation_data, tuple) else (validation_data,)), verbose=0); e = e if isinstance(e, list) else [e]
                logs.update({"val_" + m: v for m, v in zip(["loss"] + self._metrics, e)})
            for m, v in logs.items(): h.history.setdefault(m, []).append(v)
            h.epoch.append(ep)
            if verbose and verbose != "auto" or verbose == "auto": print(f"Epoch {ep + 1}/{epochs} - " + " - ".join(f"{m}: {v:.4f}" for m, v in logs.items()))
            for c in callbacks or []: c.on_epoch_end(ep, logs)
            if self.stop_training: break
        self.history = h
        return h
    def evaluate(self, x, y=None, batch_size=32, verbose=1):
        if isinstance(x, _DS): b = list(x); x, y = np.concatenate([np.asarray(i[0]) for i in b]), np.concatenate([np.asarray(i[1]) for i in b])
        p = self(np.asarray(x)); r = [float(self._loss(np.asarray(y), p)._mean())] + [float(self._metric(m, y, p.data)) for m in self._metrics]
        if verbose: print(" - ".join(f"{m}: {v:.4f}" for m, v in zip(["loss"] + self._metrics, r)))
        return r if len(r) > 1 else r[0]
    def predict(self, x, batch_size=32, verbose=1): return self(np.asarray(x)).data


keras = types.ModuleType("keras")
keras.Sequential, keras.Input = Sequential, Input
keras.layers = types.ModuleType("keras.layers")
for _c in (Layer, Dense, Dropout, Flatten, Activation, ReLU, Normalization, Embedding, Input): setattr(keras.layers, _c.__name__, _c)
keras.losses = losses
keras.optimizers = types.ModuleType("keras.optimizers"); keras.optimizers.SGD, keras.optimizers.Adam = SGD, Adam
keras.callbacks = types.ModuleType("keras.callbacks"); keras.callbacks.EarlyStopping, keras.callbacks.Callback = EarlyStopping, Callback
keras.models = types.ModuleType("keras.models"); keras.models.Sequential = Sequential
keras.utils = types.ModuleType("keras.utils"); keras.utils.set_random_seed = random.set_seed
keras.utils.to_categorical = lambda y, num_classes=None: np.eye(num_classes or int(np.max(y)) + 1)[np.asarray(y).astype(int)]
keras.__version__ = "연습용"
for _m in (keras.layers, keras.optimizers, keras.callbacks, keras.models, keras.utils):
    sys.modules[_m.__name__] = _m; sys.modules["tensorflow." + _m.__name__] = _m
sys.modules["tensorflow.keras"] = sys.modules["keras"] = keras
sys.modules["tensorflow.data"] = data


def _missing(where):
    def f(name):
        if name.startswith("__"): raise AttributeError(name)
        raise AttributeError(f"{where}.{name} 은(는) 연습용 엔진에 없는 기능이에요. 철자가 맞는지 보고, 맞다면 다른 방법으로 풀어 주세요.")
    return f


__getattr__ = _missing("tf")
for _m in (keras, keras.layers, keras.optimizers, keras.callbacks): _m.__getattr__ = _missing(_m.__name__)
