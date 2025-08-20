// content.js - Injects a floating button for mic recording and sends audio to background
(function() {
	if (window.__twinmindMicInjected) return;
	window.__twinmindMicInjected = true;

	const btn = document.createElement('button');
	btn.textContent = '🎤 Transcribe Audio';
	btn.style.position = 'fixed';
	btn.style.bottom = '24px';
	btn.style.right = '24px';
	btn.style.zIndex = 999999;
	btn.style.padding = '12px 18px';
	btn.style.background = '#1976d2';
	btn.style.color = '#fff';
	btn.style.border = 'none';
	btn.style.borderRadius = '8px';
	btn.style.boxShadow = '0 2px 8px rgba(0,0,0,0.15)';
	btn.style.fontSize = '1.1em';
	btn.style.cursor = 'pointer';
	btn.style.fontWeight = 'bold';

	let isRecording = false;
	let mediaStream = null;
	let mediaRecorder = null;
	let audioChunks = [];

	btn.onclick = async function() {
		if (!isRecording) {
			btn.textContent = '⏹️ Stop & Transcribe';
			isRecording = true;
			try {
				mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
				audioChunks = [];
				mediaRecorder = new MediaRecorder(mediaStream, { mimeType: 'audio/webm' });
				mediaRecorder.ondataavailable = (e) => {
					if (e.data.size > 0) audioChunks.push(e.data);
				};
				mediaRecorder.onstop = async () => {
					if (audioChunks.length === 0) {
						alert('No audio was captured. Make sure your microphone is working.');
						return;
					}
					const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
					// Convert Blob to ArrayBuffer for messaging
					const arrayBuffer = await audioBlob.arrayBuffer();
					chrome.runtime.sendMessage({ type: 'AUDIO_BLOB_CONTENT', audioBuffer: Array.from(new Uint8Array(arrayBuffer)) });
					if (mediaStream) {
						mediaStream.getTracks().forEach((t) => t.stop());
						mediaStream = null;
					}
				};
				mediaRecorder.start();
			} catch (err) {
				alert('Microphone capture failed: ' + (err && err.message ? err.message : err));
				isRecording = false;
				btn.textContent = '🎤 Transcribe Audio';
			}
		} else {
			isRecording = false;
			btn.textContent = '🎤 Transcribe Audio';
			if (mediaRecorder && mediaRecorder.state !== 'inactive') {
				mediaRecorder.stop();
			}
		}
	};

	document.body.appendChild(btn);
})();
