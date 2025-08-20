// sidepanel.js
let isRecording = false;
let transcript = '';
let timerInterval = null;
let startTime = null;

const startBtn = document.getElementById('start-btn');
const stopBtn = document.getElementById('stop-btn');
const copyBtn = document.getElementById('copy-btn');
const downloadBtn = document.getElementById('download-btn');
const transcriptDiv = document.getElementById('transcript');
const statusBar = document.getElementById('status-bar');
const recordingStatus = document.getElementById('recording-status');
const connectionStatus = document.getElementById('connection-status');
const timer = document.getElementById('timer');
const errorMessage = document.getElementById('error-message');

function updateTimer() {
  if (!startTime) return;
  const elapsed = Math.floor((Date.now() - startTime) / 1000);
  const min = String(Math.floor(elapsed / 60)).padStart(2, '0');
  const sec = String(elapsed % 60).padStart(2, '0');
  timer.textContent = `${min}:${sec}`;
}

// Connect to background
const port = chrome.runtime.connect();

let mediaStream = null;
let mediaRecorder = null;
let audioChunks = [];

async function startRecording() {
  isRecording = true;
  transcript = '';
  transcriptDiv.textContent = '';
  startBtn.disabled = true;
  stopBtn.disabled = false;
  recordingStatus.textContent = 'Recording';
  connectionStatus.textContent = 'Connecting...';
  errorMessage.textContent = '';
  startTime = Date.now();
  timerInterval = setInterval(updateTimer, 1000);
  try {
    mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioChunks = [];
    mediaRecorder = new MediaRecorder(mediaStream, { mimeType: 'audio/webm' });
    mediaRecorder.ondataavailable = (e) => {
      if (e.data.size > 0) audioChunks.push(e.data);
    };
    mediaRecorder.onstop = async () => {
      if (audioChunks.length === 0) {
        errorMessage.textContent = 'No audio was captured. Make sure your microphone is working.';
        return;
      }
      const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      port.postMessage({ type: 'AUDIO_BLOB', audioBlob });
      if (mediaStream) {
        mediaStream.getTracks().forEach((t) => t.stop());
        mediaStream = null;
      }
    };
    mediaRecorder.start();
    port.postMessage({ type: 'RECORDING_STARTED' });
  } catch (err) {
    errorMessage.textContent = 'Microphone capture failed: ' + (err && err.message ? err.message : err);
    isRecording = false;
    clearInterval(timerInterval);
    timer.textContent = '00:00';
    startBtn.disabled = false;
    stopBtn.disabled = true;
  }
}

function stopRecording() {
  isRecording = false;
  startBtn.disabled = false;
  stopBtn.disabled = true;
  recordingStatus.textContent = 'Idle';
  connectionStatus.textContent = 'Disconnected';
  clearInterval(timerInterval);
  timer.textContent = '00:00';
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
  }
}

function copyTranscript() {
  navigator.clipboard.writeText(transcriptDiv.textContent);
}

function downloadTranscript() {
  const blob = new Blob([transcriptDiv.textContent], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'transcript.txt';
  a.click();
  URL.revokeObjectURL(url);
}

startBtn.addEventListener('click', startRecording);
stopBtn.addEventListener('click', stopRecording);
copyBtn.addEventListener('click', copyTranscript);
downloadBtn.addEventListener('click', downloadTranscript);


port.onMessage.addListener((msg) => {
  if (msg.type === 'RECORDING_STARTED') {
    connectionStatus.textContent = 'Recording...';
    errorMessage.textContent = '';
  } else if (msg.type === 'TRANSCRIBING') {
    connectionStatus.textContent = 'Transcribing...';
  } else if (msg.type === 'TRANSCRIPT_UPDATE') {
    transcript = msg.transcript;
    transcriptDiv.textContent = transcript;
    connectionStatus.textContent = 'Done';
    errorMessage.textContent = '';
  } else if (msg.type === 'ERROR') {
    errorMessage.textContent = msg.error || 'An error occurred.';
    connectionStatus.textContent = 'Error';
    stopRecording();
  } else if (msg.type === 'RECORDING_STOPPED') {
    connectionStatus.textContent = 'Stopped';
  }
});
