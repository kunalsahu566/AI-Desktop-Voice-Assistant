const form = document.querySelector('#chat-form');
const input = document.querySelector('#message');
const conversation = document.querySelector('#conversation');
const sendButton = document.querySelector('#send-button');
const status = document.querySelector('.status');
const statusText = document.querySelector('#connection-status');
const template = document.querySelector('#message-template');
const voiceButton = document.querySelector('#voice-button');
const speechToggle = document.querySelector('#speech-toggle');
const voiceStatus = document.querySelector('#voice-status');

let voiceRepliesEnabled = true;
let recognition;

function addMessage(speaker, text, type = 'friday') {
  const node = template.content.firstElementChild.cloneNode(true);
  node.classList.add(`${type}-message`);
  node.querySelector('.avatar').textContent = type === 'user' ? 'Y' : 'F';
  node.querySelector('.speaker').textContent = speaker.toUpperCase();
  node.querySelector('.bubble').textContent = text;
  conversation.append(node);
  conversation.scrollTop = conversation.scrollHeight;
  return node;
}

function setVoiceStatus(message) { voiceStatus.textContent = message; }

function speakReply(text) {
  if (!voiceRepliesEnabled || !('speechSynthesis' in window) || !text) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.rate = 1;
  utterance.onend = () => setVoiceStatus('Tap the microphone to speak.');
  utterance.onerror = () => setVoiceStatus('Voice playback could not start.');
  window.speechSynthesis.speak(utterance);
}

function setupSpeechRecognition() {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    voiceButton.disabled = true;
    voiceButton.title = 'Speech recognition is not supported by this browser';
    setVoiceStatus('Speech input works in Chrome or Edge.');
    return;
  }
  recognition = new Recognition();
  recognition.lang = navigator.language || 'en-US';
  recognition.interimResults = true;
  recognition.continuous = false;
  recognition.onstart = () => { voiceButton.classList.add('listening'); setVoiceStatus('Listening… speak now.'); };
  recognition.onresult = (event) => {
    let transcript = '';
    for (let index = event.resultIndex; index < event.results.length; index += 1) transcript += event.results[index][0].transcript;
    input.value = transcript.trim();
    if (event.results[event.results.length - 1].isFinal && input.value) sendMessage(input.value);
  };
  recognition.onerror = (event) => {
    setVoiceStatus(event.error === 'not-allowed' ? 'Microphone permission was denied.' : `Speech input error: ${event.error}.`);
  };
  recognition.onend = () => { voiceButton.classList.remove('listening'); if (!input.value) setVoiceStatus('Tap the microphone to speak.'); };
}

async function checkStatus() {
  try {
    const response = await fetch('/api/status');
    if (!response.ok) throw new Error();
    status.classList.add('online');
    statusText.textContent = 'Friday is online';
  } catch {
    status.classList.remove('online');
    statusText.textContent = 'Server is offline';
  }
}

async function sendMessage(message) {
  if (!message) return;
  addMessage('You', message, 'user');
  input.value = '';
  sendButton.disabled = true;
  const typing = addMessage('Friday', 'Friday is thinking…');
  typing.classList.add('typing');
  try {
    const response = await fetch('/api/chat', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({message})});
    const data = await response.json();
    typing.remove();
    const reply = data.reply || data.error || 'Something went wrong.';
    addMessage('Friday', reply);
    if (data.reply) speakReply(reply);
  } catch {
    typing.remove();
    addMessage('Friday', 'I can’t reach the Friday server. Start it with: python3 web_server.py');
    checkStatus();
  } finally { sendButton.disabled = false; input.focus(); }
}

form.addEventListener('submit', (event) => { event.preventDefault(); sendMessage(input.value.trim()); });
voiceButton.addEventListener('click', () => {
  if (!recognition) return;
  if (voiceButton.classList.contains('listening')) recognition.stop();
  else { window.speechSynthesis?.cancel(); recognition.start(); }
});
speechToggle.addEventListener('click', () => {
  voiceRepliesEnabled = !voiceRepliesEnabled;
  speechToggle.setAttribute('aria-pressed', String(voiceRepliesEnabled));
  speechToggle.textContent = voiceRepliesEnabled ? '🔊 Voice replies: On' : '🔇 Voice replies: Off';
  if (!voiceRepliesEnabled) window.speechSynthesis?.cancel();
});
document.querySelector('#suggestions').addEventListener('click', (event) => { if (event.target.matches('button')) sendMessage(event.target.dataset.prompt); });
document.querySelector('#new-chat').addEventListener('click', () => { window.speechSynthesis?.cancel(); conversation.innerHTML = ''; addMessage('Friday', 'New conversation started. What would you like to do?'); input.focus(); });
setupSpeechRecognition();
checkStatus();
