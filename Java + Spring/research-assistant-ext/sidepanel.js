document.addEventListener('DOMContentLoaded', () => {
    chrome.storage.local.get(['researchNotes'], function (result) {
        if (result.researchNotes) {
            document.getElementById('notes').value = result.researchNotes;
        }
    });

    document.getElementById('summarizeBtn').addEventListener('click', summarizeText);
    document.getElementById('saveNotesBtn').addEventListener('click', saveNotes);
});

async function summarizeText() {
    try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        const [{ result }] = await chrome.scripting.executeScript({
            target: { tabId: tab.id },
            function: () => window.getSelection().toString()
        });

        if (!result) {
            showResult('Please select text to be summarized');
            return;
        }

        const respone = await fetch('http://localhost:8080/api/research/process', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body: JSON.stringify({
                content: result, 
                operation: 'summarize'
            })
        });

        if (!respone.ok) {
            throw new Error(`API error: ${respone.status}`);
        }

        const text = await respone.text();
        showResult(text.replace(/\n/g, '<br>'))
    } catch (error) {
        showResult('ERROR' + error.message);
    }
}

async function saveNotes() {
    const notes = document.getElementById('notes').value;
    chrome.storage.local.set({ 'researchNotes': notes }, function() {
        alert('Notes saved succesfully!');
    })
}

function showResult(content) {
  document.getElementById("results").innerHTML = `<div class="result-item"><div class="result-content">${content}</div></div>`;
}