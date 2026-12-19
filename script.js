const chat = document.getElementById("chat");
const input = document.getElementById("msg");
const send = document.getElementById("send");
const loading = document.getElementById("loading");
const networkStatus = document.getElementById("networkStatus");

// GEMINI API KEY
const API_KEY = "AQ.Ab8RN6LLVKIKK0ekQsgyxdZldNGtiQcgLwd8AXKva0gpuA8sAw";

// GEMINI 3.5 FLASH
const MODEL = "gemini-3.5-flash";

let conversation = [];
let busy = false;

// ADD MESSAGE TO CHAT
function addMessage(text, who) {
  const div = document.createElement("div");

  div.className = "msg " + who;

  div.textContent =
    (who === "user" ? "YOU: " : "J.A.R.V.I.S: ") + text;

  chat.appendChild(div);
  chat.scrollTop = chat.scrollHeight;
}

// SEND MESSAGE TO GEMINI
async function sendMessage() {

  const text = input.value.trim();

  if (!text || busy) return;

  if (
    !API_KEY ||
    API_KEY === "PASTE_YOUR_GEMINI_API_KEY_HERE"
  ) {
    addMessage(
      "Boss, please add your Gemini API Key in script.js.",
      "ai"
    );
    return;
  }

  if (!navigator.onLine) {
    addMessage(
      "Boss, internet connection is unavailable.",
      "ai"
    );
    return;
  }

  addMessage(text, "user");

  input.value = "";

  busy = true;
  send.disabled = true;
  loading.hidden = false;

  networkStatus.textContent = "● CONNECTING";

  conversation.push({
    role: "user",
    parts: [{ text: text }]
  });

  try {

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      MODEL +
      ":generateContent";

    const response = await fetch(url, {

      method: "POST",

      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": API_KEY
      },

      body: JSON.stringify({

        systemInstruction: {
          parts: [{
            text:
              "You are J.A.R.V.I.S, an advanced intelligent AI assistant. " +
              "Address the user as Boss. " +
              "Be friendly, smart, professional and helpful. " +
              "Understand Telugu, English, Hindi, Tamil and other languages. " +
              "Always reply in the same language used by the user. " +
              "Give accurate and clear answers."
          }]
        },

        contents: conversation,

        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 2048
        }

      })

    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.error?.message ||
        "Gemini API Error: " + response.status
      );
    }

    const reply =
      data.candidates?.[0]?.content?.parts
        ?.map(part => part.text || "")
        .join("")
        .trim();

    if (!reply) {
      throw new Error(
        "Gemini did not return a text response."
      );
    }

    conversation.push({
      role: "model",
      parts: [{ text: reply }]
    });

    addMessage(reply, "ai");

    networkStatus.textContent = "● ONLINE";

  } catch (error) {

    conversation.pop();

    addMessage(
      "Sorry Boss! " + error.message,
      "ai"
    );

    networkStatus.textContent = "● ERROR";

  } finally {

    busy = false;
    send.disabled = false;
    loading.hidden = true;

    input.focus();

  }

}

// SEND BUTTON
send.addEventListener("click", sendMessage);

// ENTER KEY
input.addEventListener("keydown", function(event) {

  if (event.key === "Enter") {
    event.preventDefault();
    sendMessage();
  }

});

// NETWORK STATUS
function updateNetwork() {

  networkStatus.textContent = navigator.onLine
    ? "● ONLINE"
    : "● OFFLINE";

}

window.addEventListener("online", updateNetwork);
window.addEventListener("offline", updateNetwork);

updateNetwork();
