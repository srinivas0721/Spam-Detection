# app.py
from fastapi import FastAPI, HTTPException, Request
from fastapi.responses import HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from pydantic import BaseModel
import joblib
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing.sequence import pad_sequences
import re
import nltk
nltk.download("stopwords", quiet=True)
nltk.download("punkt", quiet=True)

from nltk.corpus import stopwords
from nltk.stem import PorterStemmer
from nltk.tokenize import word_tokenize
from datetime import datetime

# Initialize FastAPI
app = FastAPI(title="Spam Detection LSTM API")

# Mount static files and templates
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")

# Request & Response models
class PredictionRequest(BaseModel):
    text: str

class PredictionResponse(BaseModel):
    message: str
    prediction: str
    confidence: float
    timestamp: str

# Load LSTM model & tokenizer
MODEL_PATH = "email_lstm_model.keras"  # your saved LSTM model
TOKENIZER_PATH = "tokenizer.joblib"    # your saved tokenizer

model = load_model(MODEL_PATH)
tokenizer = joblib.load(TOKENIZER_PATH)

# Preprocessing setup
stemmer = PorterStemmer()
stop_words = set(stopwords.words('english'))
MAXLEN = 200  # same as training

def preprocess_input(text: str):
    text = text.lower()
    text = re.sub(r'\[.*?\]', '', text)
    text = re.sub(r'https?://\S+|www\.\S+', '', text)
    text = re.sub(r'<.*?>+', '', text)
    text = re.sub(r'[^a-zA-Z]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    tokens = word_tokenize(text)
    filtered = [stemmer.stem(w) for w in tokens if w not in stop_words]
    return " ".join(filtered)

def predict_lstm_with_confidence(text: str):
    clean = preprocess_input(text)
    seq = tokenizer.texts_to_sequences([clean])
    pad = pad_sequences(seq, maxlen=MAXLEN, padding='post', truncating='post')
    prob = float(model.predict(pad)[0][0])  # probability of Spam
    label = "Spam" if prob > 0.5 else "Ham"
    confidence = prob if label == "Spam" else 1 - prob
    return label, confidence

# API Endpoints
@app.get("/", response_class=HTMLResponse)
async def home(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})

@app.post("/api/predict", response_model=PredictionResponse)
async def predict(request: PredictionRequest):
    if not request.text.strip():
        raise HTTPException(status_code=400, detail="Message text cannot be empty")
    label, confidence = predict_lstm_with_confidence(request.text)
    return {
        "message": request.text.strip(),
        "prediction": label,
        "confidence": round(confidence, 4),
        "timestamp": datetime.now().isoformat()
    }

@app.get("/health")
async def health_check():
    return {
        "status": "healthy",
        "model_loaded": True
    }

# Run with: uvicorn app:app --reload
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
