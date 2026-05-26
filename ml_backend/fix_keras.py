import os
os.environ["TF_USE_LEGACY_KERAS"] = "1"
import tensorflow as tf

# Patch 1: InputLayer batch_shape bug
original_input_init = tf.keras.layers.InputLayer.__init__
def patched_input_init(self, *args, **kwargs):
    if 'batch_shape' in kwargs:
        kwargs['batch_input_shape'] = kwargs.pop('batch_shape')
    original_input_init(self, *args, **kwargs)
tf.keras.layers.InputLayer.__init__ = patched_input_init

# Patch 2: Sanitize dtype dicts in Layer from_config
original_from_config = tf.keras.layers.Layer.from_config
@classmethod
def patched_from_config(cls, config):
    if 'dtype' in config and isinstance(config['dtype'], dict):
        config['dtype'] = config['dtype'].get('config', {}).get('name', 'float32')
    return original_from_config.__func__(cls, config)
tf.keras.layers.Layer.from_config = patched_from_config

# Patch 3: Sanitize dtype dicts in Layer __init__ (belt and suspenders)
original_layer_init = tf.keras.layers.Layer.__init__
def patched_layer_init(self, *args, **kwargs):
    if 'dtype' in kwargs and isinstance(kwargs['dtype'], dict):
        kwargs['dtype'] = kwargs['dtype'].get('config', {}).get('name', 'float32')
    original_layer_init(self, *args, **kwargs)
tf.keras.layers.Layer.__init__ = patched_layer_init
