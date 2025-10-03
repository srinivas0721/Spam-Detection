let predictionHistory = [];

async function predictSpam() {
    const messageInput = document.getElementById('messageInput');
    const predictBtn = document.getElementById('predictBtn');
    const errorMessage = document.getElementById('errorMessage');
    const resultDisplay = document.getElementById('resultDisplay');
    const noResult = document.getElementById('noResult');
    
    const text = messageInput.value.trim();
    
    if (!text) {
        showError('Please enter a message');
        return;
    }
    
    errorMessage.style.display = 'none';
    predictBtn.disabled = true;
    predictBtn.innerHTML = '<span class="loading"></span> Analyzing...';
    
    try {
        const response = await fetch('/api/predict', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text: text })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.detail || 'Prediction failed');
        }
        
        const result = await response.json();
        displayResult(result);
        addToHistory(result);
        
    } catch (error) {
        showError(error.message);
    } finally {
        predictBtn.disabled = false;
        predictBtn.innerHTML = 'Predict';
    }
}

function displayResult(result) {
    const resultDisplay = document.getElementById('resultDisplay');
    const noResult = document.getElementById('noResult');
    const resultLabel = document.getElementById('resultLabel');
    const resultMessage = document.getElementById('resultMessage');
    const confidenceValue = document.getElementById('confidenceValue');
    const progressFill = document.getElementById('progressFill');
    
    noResult.style.display = 'none';
    resultDisplay.style.display = 'block';
    
    const isSpam = result.prediction === 'Spam';
    resultDisplay.className = 'result-display ' + (isSpam ? 'spam' : 'not-spam');
    resultLabel.className = 'result-label ' + (isSpam ? 'spam' : 'not-spam');
    resultLabel.textContent = result.prediction;
    
    resultMessage.textContent = `Message: "${result.message.substring(0, 100)}${result.message.length > 100 ? '...' : ''}"`;
    
    const confidencePercent = Math.round(result.confidence * 100);
    confidenceValue.textContent = confidencePercent + '%';
    progressFill.style.width = confidencePercent + '%';
}

function addToHistory(result) {
    predictionHistory.unshift(result);
    if (predictionHistory.length > 10) {
        predictionHistory.pop();
    }
    updateHistoryTable();
}

function updateHistoryTable() {
    const historyContainer = document.getElementById('historyContainer');
    
    if (predictionHistory.length === 0) {
        historyContainer.innerHTML = '<div class="no-history">No predictions yet</div>';
        return;
    }
    
    let tableHTML = `
        <table class="history-table">
            <thead>
                <tr>
                    <th>Time</th>
                    <th>Message</th>
                    <th>Prediction</th>
                    <th>Confidence</th>
                </tr>
            </thead>
            <tbody>
    `;
    
    predictionHistory.forEach(item => {
        const time = new Date(item.timestamp).toLocaleTimeString();
        const isSpam = item.prediction === 'Spam';
        const badgeClass = isSpam ? 'spam' : 'not-spam';
        const confidence = Math.round(item.confidence * 100);
        
        tableHTML += `
            <tr>
                <td>${time}</td>
                <td class="history-message" title="${item.message}">${item.message}</td>
                <td><span class="badge ${badgeClass}">${item.prediction}</span></td>
                <td>${confidence}%</td>
            </tr>
        `;
    });
    
    tableHTML += '</tbody></table>';
    historyContainer.innerHTML = tableHTML;
}

function showError(message) {
    const errorMessage = document.getElementById('errorMessage');
    errorMessage.textContent = message;
    errorMessage.style.display = 'block';
}

document.getElementById('messageInput').addEventListener('keypress', function(e) {
    if (e.key === 'Enter' && e.ctrlKey) {
        predictSpam();
    }
});
