
document.addEventListener('DOMContentLoaded', () => {
    const chat = document.getElementById('chat');
    const input = document.getElementById('msg');
    const send = document.getElementById('send');

    const API_URL =
        'https://solitary-dawn-4017.bennybennt7.workers.dev/';

    let history = [];
    let isSending = false;

    if (!chat || !input || !send) {
        console.error('JARVIS: HTML elements missing.');
        alert('JARVIS Error: HTML elements not found.');
        return;
    }

    function addMessage(text, type) {
        const element = document.createElement('div');
        element.className = 'msg ' + type;
        element.textContent = text;
        chat.appendChild(element);
        chat.scrollTop = chat.scrollHeight;
        return element;
    }

    async function sendMessage() {
        const message = input.value.trim();

        if (!message || isSending) return;

        addMessage('YOU: ' + message, 'user');

        input.value = '';
        isSending = true;
        send.disabled = true;

        const loading = addMessage(
            'J.A.R.V.I.S: Processing...',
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

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || 'Server error: ' + response.status
                );
            }

            const reply =
                data.reply ||
                data.response?.reply ||
                data.text;

            if (typeof reply !== 'string' || !reply.trim()) {
                throw new Error('Empty AI response.');
            }

            loading.textContent = 'J.A.R.V.I.S: ' + reply;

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

    send.addEventListener('click', sendMessage);

    input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            sendMessage();
        }
    });

    console.log('JARVIS: Script loaded successfully.');
});
