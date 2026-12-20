const chat = document.getElementById('chat');
const input = document.getElementById('msg');
const send = document.getElementById('send');

const API_URL =
    'https://solitary-dawn-4017.bennybennt7.workers.dev/';

let history = [];
let isSending = false;

async function sendMessage() {
    const message = input.value.trim();

    // Prevent empty messages and duplicate requests
    if (!message || isSending) return;

    if (!chat || !input || !send) {
        console.error('JARVIS: Required HTML elements not found.');
        return;
    }

    addMessage('YOU: ' + message, 'user');

    input.value = '';
    isSending = true;
    send.disabled = true;

    const loading = addMessage(
        'J.A.R.V.I.S: Processing your request...',
        'ai'
    );

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                history: history
            })
        });

        let data;

        try {
            data = await response.json();
        } catch {
            throw new Error('Invalid response from AI server.');
        }

        if (!response.ok) {
            throw new Error(
                data.error || `Server error: ${response.status}`
            );
        }

        const reply =
            data.reply ||
            data.response?.reply ||
            data.text;

        if (!reply || typeof reply !== 'string') {
            throw new Error('J.A.R.V.I.S returned an empty response.');
        }

        loading.textContent = 'J.A.R.V.I.S: ' + reply;

        // Save conversation history
        history.push(
            {
                role: 'user',
                parts: [{ text: message }]
            },
            {
                role: 'model',
                parts: [{ text: reply }]
            }
        );

    } catch (error) {
        console.error('JARVIS Error:', error);

        loading.textContent =
            'J.A.R.V.I.S: Connection Error - ' + error.message;

    } finally {
        isSending = false;
        send.disabled = false;
        input.focus();
    }
}

function addMessage(text, type) {
    const messageElement = document.createElement('div');

    messageElement.className = 'msg ' + type;
    messageElement.textContent = text;

    chat.appendChild(messageElement);
    chat.scrollTop = chat.scrollHeight;

    return messageElement;
}

// SEND button
send.addEventListener('click', sendMessage);

// ENTER key
input.addEventListener('keydown', function (event) {
    if (event.key === 'Enter' && !event.shiftKey) {
        event.preventDefault();
        sendMessage();
    }
});
