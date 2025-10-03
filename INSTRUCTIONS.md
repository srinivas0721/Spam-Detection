# Spam Detection Application - Deployment Guide

## Prerequisites

Before running the application, ensure you have:
- Python 3.11 installed
- Your pre-trained models:
  - `svm_spam_model.joblib` (SVM model file)
  - `sentence_bert_embedder/` (Sentence-BERT model directory)

## Local Deployment

### 1. Install Dependencies

```bash
pip install -r requirements.txt
```

### 2. Place Model Files

Make sure your model files are in the project root directory:
```
project/
├── app.py
├── requirements.txt
├── svm_spam_model.joblib          # Your SVM model
├── sentence_bert_embedder/         # Your Sentence-BERT model
│   ├── config.json
│   ├── pytorch_model.bin
│   └── ...
└── INSTRUCTIONS.md
```

### 3. Run the Application

```bash
python app.py
```

Or using uvicorn directly:

```bash
uvicorn app:app --host 0.0.0.0 --port 5000
```

### 4. Access the Application

Open your browser and navigate to:
- Web Interface: `http://localhost:5000`
- API Docs: `http://localhost:5000/docs`
- Health Check: `http://localhost:5000/health`

## Deployment on Render

### 1. Prepare Your Repository

Make sure your GitHub repository contains:
- `app.py`
- `requirements.txt`
- `svm_spam_model.joblib`
- `sentence_bert_embedder/` directory with all model files

### 2. Create a New Web Service on Render

1. Go to [Render Dashboard](https://dashboard.render.com/)
2. Click "New +" and select "Web Service"
3. Connect your GitHub repository
4. Configure the service:

**Build Settings:**
- **Name:** `spam-detection-api` (or your preferred name)
- **Region:** Select your preferred region
- **Branch:** `main` (or your default branch)
- **Runtime:** `Python 3`
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `uvicorn app:app --host 0.0.0.0 --port $PORT`

**Environment:**
- **Instance Type:** Choose based on your needs (Free tier available)

### 3. Environment Variables (Optional)

If you need any environment variables, add them in the Render dashboard:
- Go to your service → Environment tab
- Add any required variables

### 4. Deploy

1. Click "Create Web Service"
2. Render will automatically:
   - Clone your repository
   - Install dependencies
   - Start your application
3. Once deployed, you'll get a URL like: `https://your-app-name.onrender.com`

### 5. Verify Deployment

Visit your deployed URL:
- Web Interface: `https://your-app-name.onrender.com`
- API Docs: `https://your-app-name.onrender.com/docs`
- Health Check: `https://your-app-name.onrender.com/health`

## API Usage

### Using the JSON API Endpoint

**Request:**
```bash
curl -X POST "http://localhost:5000/api/predict" \
  -H "Content-Type: application/json" \
  -d '{"text": "Congratulations! You won $1000. Click here to claim your prize!"}'
```

**Response:**
```json
{
  "message": "Congratulations! You won $1000. Click here to claim your prize!",
  "prediction": "Spam",
  "confidence": 0.95,
  "timestamp": "2025-10-02T12:34:56.789012"
}
```

### Prediction Results

- **prediction**: Either "Spam" or "Not Spam"
- **confidence**: Score between 0 and 1 (higher = more confident)
- **timestamp**: ISO format timestamp of the prediction

## Features

### Web Interface
- Clean, professional design with responsive layout
- Text input for message prediction
- Real-time prediction results with confidence scores
- Prediction history table showing last 10 predictions
- Mobile-friendly design

### API Endpoints
- `GET /` - Web interface
- `POST /api/predict` - JSON API for predictions
- `GET /health` - Health check endpoint
- `GET /docs` - Interactive API documentation

## Troubleshooting

### Models Not Loading
If you see "Models not loaded" error:
1. Verify model files are in the correct location
2. Check file permissions
3. View logs for detailed error messages

### Port Issues (Local)
If port 5000 is in use:
```bash
uvicorn app:app --host 0.0.0.0 --port 8000
```

### Memory Issues on Render
If you encounter memory issues:
1. Upgrade to a higher tier instance
2. Optimize your model files (reduce size if possible)
3. Consider using model quantization

## Notes

- The application uses SVM decision function for confidence scores
- Predictions are not stored permanently (in-memory only)
- For production use, consider adding:
  - Database for persistent history
  - Rate limiting
  - Authentication
  - HTTPS enforcement
