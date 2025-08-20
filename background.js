// background.js (service worker)
// Insert your OpenAI API key below
const OPENAI_API_KEY = 'YOUR_OPENAI_API_KEY_HERE'; // <-- Insert your OpenAI API key here (do not commit real keys)

let mediaStream = null;
let mediaRecorder = null;
let audioChunks = [];
let port = null;
let isRecording = false;

function sendToSidepanel(type, payload) {
  if (port) {
    port.postMessage({ type, ...payload });
  }
}

chrome.runtime.onConnect.addListener((p) => {
  port = p;
  port.onDisconnect.addListener(() => { port = null; });
});

chrome.runtime.onMessage.addListener(async (message, sender, sendResponse) => {
  if (message.type === 'START_RECORDING') {
    // Do nothing, handled in sidepanel.js now
  } else if (message.type === 'STOP_RECORDING') {
    // Do nothing, handled in sidepanel.js now
  } else if (message.type === 'AUDIO_BLOB') {
    sendToSidepanel('TRANSCRIBING', {});
    try {
      const transcript = await transcribeAudio(message.audioBlob);
      if (!transcript || transcript.trim() === '') {
        sendToSidepanel('ERROR', { error: 'No transcript returned. Try again with clear speech.' });
      } else {
        sendToSidepanel('TRANSCRIPT_UPDATE', { transcript });
      }
    } catch (err) {
      sendToSidepanel('ERROR', { error: err.message });
    }
  } else if (message.type === 'AUDIO_BLOB_CONTENT') {
    // message.audioBuffer is an array of bytes
    const uint8 = new Uint8Array(message.audioBuffer);
    const audioBlob = new Blob([uint8], { type: 'audio/webm' });
    sendToSidepanel('TRANSCRIBING', {});
    try {
      const transcript = await transcribeAudio(audioBlob);
      if (!transcript || transcript.trim() === '') {
        sendToSidepanel('ERROR', { error: 'No transcript returned. Try again with clear speech.' });
      } else {
        sendToSidepanel('TRANSCRIPT_UPDATE', { transcript });
      }
    } catch (err) {
      sendToSidepanel('ERROR', { error: err.message });
    }
  }
});

async function transcribeAudio(audioBlob) {
  // OpenAI Whisper expects multipart/form-data with a file
  const form = new FormData();
  form.append('file', audioBlob, 'audio.webm');
  form.append('model', 'whisper-1');
  try {
    const response = await fetch('https://api.openai.com/v1/audio/transcriptions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${OPENAI_API_KEY}`
      },
      body: form
    });
    if (!response.ok) {
      const errText = await response.text();
      throw new Error('Transcription failed: ' + errText);
    }
    const data = await response.json();
    return data.text || '';
  } catch (err) {
    console.error('Transcription error:', err);
    throw err;
  }
}
