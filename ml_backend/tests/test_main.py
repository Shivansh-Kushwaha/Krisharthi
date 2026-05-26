from fastapi.testclient import TestClient
import sys
import os

# Add the parent directory to sys.path to import the app
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import app

client = TestClient(app)

def test_health():
    response = client.get("/api/ml/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

def test_recommend_crop():
    payload = {
        "nitrogen": 90.0,
        "phosphorus": 42.0,
        "potassium": 43.0,
        "temperature": 20.8,
        "humidity": 82.0,
        "ph": 6.5,
        "rainfall": 202.9
    }
    response = client.post("/api/ml/recommend-crop", json=payload)
    assert response.status_code == 200
    assert response.json()["success"] is True
    assert "recommendedCrop" in response.json()["data"]

def test_diagnose_no_file():
    response = client.post("/api/ml/diagnose")
    assert response.status_code == 422 # Validation error for missing file

def test_diagnose_with_mock_image():
    # Create a small mock image
    from PIL import Image
    import io
    
    img = Image.new('RGB', (224, 224), color = 'red')
    img_byte_arr = io.BytesIO()
    img.save(img_byte_arr, format='JPEG')
    img_byte_arr = img_byte_arr.getvalue()
    
    files = {"image": ("test.jpg", img_byte_arr, "image/jpeg")}
    response = client.post("/api/ml/diagnose", files=files)
    
    # It might fail with 503 if models are not found, or 200 if successful
    assert response.status_code in [200, 503]
