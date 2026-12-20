const chat = document.getElementById('chat');
const input = document.getElementById('msg');
const send = document.getElementById('send');

const API_URL = 'https://solitary-dawn-4017.bennybennt7.workers.dev/';

let history = [];

async function sendMessage() {
    const message = input.value.trim();

    if (!message || send.disabled) return;

    add('YOU: ' + message, 'user');
    input.value = '';

    const loading = add('J.A.R.V.I.S: Thinking...', 'ai');

    send.disabled = true;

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

        if (!response.ok) {
            throw new Error('Server error: ' + response.status);
        }

        const data = await response.json();

        const answer = data.reply || data.response || data.text;

        if (!answer) {
            throw new Error('AI returned an empty response.');
        }

        loading.innerText = 'J.A.R.V.I.S: ' + answer;

        history.push(
            { role: 'user', parts: [{ text: message }] },
            { role: 'model', parts: [{ text: answer }] }
        );

    } catch (error) {
        loading.innerText =
            'J.A.R.V.I.S: Connection error. Please check the AI server.';

        console.error('JARVIS Error:', error);

    } finally
