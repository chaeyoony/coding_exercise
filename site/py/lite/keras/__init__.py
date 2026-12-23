"""import keras 로 불러도 연습용 TensorFlow 안의 keras 를 쓴다."""
import sys
import tensorflow as _tf
sys.modules["keras"] = _tf.keras
