# Spam Detection Application - Deployment Guide

## Prerequisites

Before running the application, ensure you have:
- Python 3.11 installed
- Your pre-trained models:
  - `tokenizer.joblib` (tokenizer file)
  - `email_lstm_model.keras` (LSTM model file)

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
├── tokenizer.joblib         # Your Tokenizer File
├── email_lstm_model.keras         # Your LSTM model
│   
|── static
│   ├── script.js
│   └── style.css
|── templates
│   └── index.html
|
└── README.md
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

