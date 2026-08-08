// =====================
// Talkify - Real-Time Chat
// =====================

const chatBox     = document.getElementById('chatBox');
const msgInput    = document.getElementById('msgInput');
const sendBtn     = document.getElementById('sendBtn');
const clearBtn    = document.getElementById('clearChatBtn');
const emojiBtn    = document.getElementById('emojiBtn');
const emojiPicker = document.getElementById('emojiPicker');
const typingBox   = document.getElementById('typingIndicator');

const STORAGE_KEY = 'chatbox_messages';
const MAX_MESSAGES = 60;

// ---------- Data ----------
let messages = [];
try {
    messages = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    if (!Array.isArray(messages)) messages = [];
} catch (e) {
    messages = [];
}

// ---------- Tiny helpers ----------
function formatTime() {
    return new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function scrollToBottom() {
    chatBox.scrollTop = chatBox.scrollHeight;
}

function persist() {
    messages = messages.slice(-MAX_MESSAGES);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages));
}

// ---------- Rendering ----------
function renderMessage(msg) {
    const wrapper = document.createElement('div');
    wrapper.className = 'msg ' + msg.from;   // sent / received

    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    bubble.textContent = msg.text;

    const time = document.createElement('span');
    time.className = 'timestamp';
    time.textContent = msg.time;

    wrapper.appendChild(bubble);
    wrapper.appendChild(time);
    chatBox.appendChild(wrapper);
}

function loadMessages() {
    messages.forEach(renderMessage);
    scrollToBottom();
}

function addMessage(text, from) {
    const msg = {
        text: String(text).trim(),
        from: from,                         // 'sent' | 'received'
        time: formatTime()
    };
    messages.push(msg);
    renderMessage(msg);
    persist();
    scrollToBottom();
    return msg;
}

// ---------- Chatbot replies ----------
const botReplies = [
    "That sounds interesting! Tell me more. 🙂",
    "I'm just a simple bot, but I'm all ears! 👂",
    "Got it! Anything else you'd like to chat about?",
    "Cool! Let's keep this conversation rolling.",
    "Nice input! What else is on your mind?",
    "Thanks for sharing! I wish I was as smart as you. 🙇"
];

function matchBotReply(userText) {
    const text = userText.toLowerCase();

    if (text.includes('hello') || text.includes('hi ') || text === 'hi' || text.includes('salam'))
        return "Hello! Great to hear from you. How can I help today? 😊";

    if (text.includes('how are you') || text.includes('how r u'))
        return "I'm doing great, thanks for asking! How about you?";

    if (text.includes('name'))
        return "I'm Talkify — your friendly demo assistant. 🤖";

    if (text.includes('time'))
        return "It's " + formatTime() + " right now. ⏰";

    if (text.includes('date') || text.includes('today'))
        return "Today is " + new Date().toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' }) + ". 📅";

    if (text.includes('weather'))
        return "I wish I had a forecast window! Try asking me the time or today's date instead. ☀️";

    if (text.includes('thank'))
        return "You're most welcome! Happy to help anytime. 😊";

    if (text.includes('help'))
        return "Try saying hi, ask my name, the time, the date, or the weather — or just chat with me!";

    if (text.includes('goodbye') || text.includes('bye'))
        return "Goodbye! Come back and chat anytime. 👋";

    return botReplies[Math.floor(Math.random() * botReplies.length)];
}

// ---------- Sending ----------
function sendMessage() {
    const text = msgInput.value.trim();
    if (!text) return;

    addMessage(text, 'sent');
    msgInput.value = '';
    scheduleBotReply(text);
}

let botTimer = null;
let botText = null;

function scheduleBotReply(userText) {
    // Start "typing" right away
    typingBox.classList.remove('hidden');
    scrollToBottom();

    // If the user sent several messages fast, cancel previous pending bot reply
    if (botTimer) clearTimeout(botTimer);
    botText = userText;

    botTimer = setTimeout(() => {
        botTimer = null;
        typingBox.classList.add('hidden');
        addMessage(matchBotReply(botText), 'received');
    }, 1000 + Math.random() * 900);
}

// ---------- Events ----------
sendBtn.addEventListener('click', sendMessage);

msgInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        sendMessage();
    }
});

// ---------- Emoji picker ----------
const emojis = ['😀', '😄', '😂', '😊', '😍', '😎', '🤔', '🥳',
                '👍', '👎', '🙏', '💪', '🔥', '❤️', '✨', '🎉',
                '😴', '🤖', '🙌', '💯', '🍕', '☕', '⚡', '🎵'];

function buildEmojiPicker() {
    emojis.forEach((e) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = e;
        btn.addEventListener('click', () => {
            msgInput.value += e;
            msgInput.focus();
            emojiPicker.classList.add('hidden');
        });
        emojiPicker.appendChild(btn);
    });
}

emojiBtn.addEventListener('click', () => emojiPicker.classList.toggle('hidden'));

document.addEventListener('click', (e) => {
    if (!emojiPicker.classList.contains('hidden') &&
        !emojiPicker.contains(e.target) && e.target !== emojiBtn) {
        emojiPicker.classList.add('hidden');
    }
});

// ---------- Clear chat ----------
clearBtn.addEventListener('click', () => {
    if (messages.length === 0) return;

    const pop = document.createElement('div');
    pop.className = 'clear-pop';
    pop.innerHTML = `
        <div class="clear-box">
            <h3>Clear conversation?</h3>
            <p>All messages will be deleted permanently.</p>
            <div class="tns-actions">
                <button class="btn btn-cancel">Keep messages</button>
                <button class="btn btn-confirm">Yes, clear</button>
            </div>
        </div>`;

    document.body.appendChild(pop);

    pop.querySelector('.btn-cancel').addEventListener('click', () => pop.remove());
    pop.addEventListener('click', (e) => { if (e.target === pop) pop.remove(); });
    pop.querySelector('.btn-confirm').addEventListener('click', () => {
        messages = [];
        localStorage.removeItem(STORAGE_KEY);
        chatBox.innerHTML = '';
        pop.remove();
    });
});

// ---------- Boot ----------
buildEmojiPicker();
loadMessages();
msgInput.focus();