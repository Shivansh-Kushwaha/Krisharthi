import os
import sys

sys.path.append('d:/Projects/krisharthi/ml_backend')

from model_utils import load_disease_model

MODEL_DIR = "d:/Projects/krisharthi/ml_backend/models"
DISEASE_MODEL_PATH = os.path.join(MODEL_DIR, "plant_disease_model.h5")

print(f"Checking if file exists: {os.path.exists(DISEASE_MODEL_PATH)}")

model = load_disease_model(DISEASE_MODEL_PATH)
print("Model loaded.")
