# Real-Time Audio Transcription Chrome Extension

## Overview
This Chrome extension captures audio from the active browser tab and provides real-time transcription in a sidepanel. It uses the OpenAI Whisper API for transcription (can be swapped for other APIs if needed).

## Features
- Start/stop recording tab audio
- Real-time transcription display in sidepanel
- Status indicators and meeting timer
- Export transcript (copy/download)
- Error handling and user feedback

## Setup Instructions
1. Clone or download this repository.
2. Get an OpenAI API key (https://platform.openai.com/account/api-keys).
3. Add your API key to `background.js` (see the comment in the file).
4. Load the extension in Chrome:
   - Go to `chrome://extensions/`
   - Enable Developer mode
   - Click "Load unpacked" and select the `twinmind-chrome-extension` folder
5. Open the sidepanel and start recording!

## File Structure
- `manifest.json` - Chrome extension manifest (V3)
- `background.js` - Service worker for audio capture and API calls
- `sidepanel.html`/`sidepanel.js` - User interface
- `content.js` - Minimal, for tab interaction
- `styles.css` - UI styling

## API Configuration
- By default, uses OpenAI Whisper API. You can swap to Google or Deepgram by updating `background.js`.

## Demo Video
(Include a link to your demo video here)

## Known Limitations
- Only supports active tab audio capture (multi-tab/mic capture is a bonus)
- Requires a valid API key for transcription

## Contact
For questions, contact hiring@twinmind.com
