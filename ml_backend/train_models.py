import os
import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score
import joblib
import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
from model_utils import get_disease_model, DISEASE_CLASSES, CROPS

MODEL_DIR = "models"
if not os.path.exists(MODEL_DIR):
    os.makedirs(MODEL_DIR)

def train_crop_recommender(csv_path="data/crop_recommendation.csv"):
    """
    Trains a Random Forest Classifier for crop recommendation.
    Expected columns: N, P, K, temperature, humidity, ph, rainfall, label
    """
    if not os.path.exists(csv_path):
        print(f"Error: {csv_path} not found. Please place the Kaggle dataset CSV at {csv_path}")
        return

    df = pd.read_csv(csv_path)
    # Ensure columns are present
    required_cols = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall']
    if not all(col in df.columns for col in required_cols):
        print(f"Error: Missing columns in CSV. Expected: {required_cols}")
        return

    X = df[required_cols]
    y = df['label']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    # Random Forest with 100 estimators for high accuracy
    model = RandomForestClassifier(n_estimators=100, random_state=42)
    model.fit(X_train, y_train)

    y_pred = model.predict(X_test)
    acc = accuracy_score(y_test, y_pred)
    print(f"Crop Recommendation Model Accuracy: {acc * 100:.2f}%")

    model_path = os.path.join(MODEL_DIR, "crop_recommendation_model.pkl")
    joblib.dump(model, model_path)
    print(f"Model saved to {model_path}")

def train_disease_classifier(dataset_dir="data/plant_village"):
    """
    Trains the Disease Classifier using Transfer Learning (MobileNetV3Small).
    Expects subfolders named after the 38 disease classes.
    """
    if not os.path.exists(dataset_dir):
        print(f"Error: {dataset_dir} not found. Please place the Kaggle PlantVillage dataset there.")
        return

    # Image Data Generators for high-performance preprocessing
    datagen = ImageDataGenerator(
    preprocessing_function=tf.keras.applications.efficientnet.preprocess_input,
    validation_split=0.2,
    rotation_range=20,
    horizontal_flip=True,
    zoom_range=0.15
)

    train_gen = datagen.flow_from_directory(
        dataset_dir,
        target_size=(224, 224),
        batch_size=32,
        class_mode='categorical',
        subset='training'
    )

    val_gen = datagen.flow_from_directory(
        dataset_dir,
        target_size=(224, 224),
        batch_size=32,
        class_mode='categorical',
        subset='validation'
    )

    model = get_disease_model(num_classes=len(DISEASE_CLASSES))
    
    from tensorflow.keras.callbacks import EarlyStopping, ModelCheckpoint

    print("Starting training for Plant Disease Detection (Phase 1: Frozen Base)...")
    model.fit(train_gen, validation_data=val_gen, epochs=10) # Phase 1
    
    print("Starting fine-tuning (Phase 2: Unfrozen Last 30 Layers)...")
    base_model = model.layers[0]
    base_model.trainable = True
    for layer in base_model.layers[:-30]:
        layer.trainable = False
        
    model.compile(optimizer=tf.keras.optimizers.Adam(1e-5), 
                  loss='categorical_crossentropy', metrics=['accuracy'])
                  
    checkpoint_path = os.path.join(MODEL_DIR, "plant_disease_model.keras")
    checkpoint = ModelCheckpoint(checkpoint_path, monitor='val_accuracy', save_best_only=True, verbose=1)
    early_stop = EarlyStopping(monitor='val_accuracy', patience=3, restore_best_weights=True)
    
    model.fit(
        train_gen, 
        validation_data=val_gen, 
        epochs=15,
        callbacks=[checkpoint, early_stop]
    )

    model_path = checkpoint_path
    model.save(model_path)
    print(f"Model saved to {model_path}")

if __name__ == "__main__":
    import sys
    if len(sys.argv) > 1:
        if sys.argv[1] == "crop":
            train_crop_recommender()
        elif sys.argv[1] == "disease":
            train_disease_classifier()
        else:
            train_crop_recommender()
            train_disease_classifier()
    else:
        train_crop_recommender()
        train_disease_classifier()
