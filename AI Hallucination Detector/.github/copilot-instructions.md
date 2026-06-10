<!-- Use this file to provide workspace-specific custom instructions to Copilot. -->

## AI Hallucination Detector Extension

A browser extension that detects and fact-checks suspicious claims and AI hallucinations on webpages.

### Project Overview

- **Type**: Chrome/Chromium Browser Extension (Manifest v3)
- **Tech Stack**: Vanilla JavaScript, HTML/CSS, Chrome APIs
- **Purpose**: Verify factual claims using multiple fact-checking sources

### Key Components

1. **Background Service Worker** (`src/scripts/background.js`)
   - Handles API calls to fact-checking sources
   - Manages result caching
   - Processes claim verification requests

2. **Content Script** (`src/scripts/content.js`)
   - Extracts potential claims from webpage text
   - Communicates with background worker
   - Highlights suspicious claims with interactive tooltips

3. **Popup UI** (`src/ui/popup.html/js`)
   - Scanner controls and toggles
   - Page statistics (claims found, suspicious count)
   - Access to settings

4. **Options Page** (`src/ui/options.html/js`)
   - API key configuration
   - Scanning behavior settings
   - Display preferences
   - Privacy controls

### Getting Started

1. **Load in Chrome**:
   - Open `chrome://extensions/`
   - Enable Developer mode
   - Click "Load unpacked"
   - Select the extension folder

2. **Configure Settings**:
   - Click extension popup → "Open Settings"
   - Add API keys (optional but recommended)
   - Customize scanning behavior

3. **Start Scanning**:
   - Navigate to any website
   - Claims will be automatically detected and highlighted
   - Hover over highlights to see verification details

### Architecture

- **Fact-Check Sources**:
  - Google Fact Check API (requires API key)
  - Wikipedia (free, no key needed)
  - Custom APIs (configurable)

- **Claim Detection**:
  - Pattern-based extraction
  - Configurable min/max lengths
  - Dynamic content monitoring

- **Confidence Scoring**:
  - 0-100% scale
  - Based on source verification
  - Cached for performance

### Development Notes

- Uses Chrome Storage API for settings persistence
- Service worker for background processing
- Content script isolation for DOM manipulation
- No external dependencies (vanilla JS)
- Follows Chrome Web Store policies

### Testing Workflow

1. Make changes to any source file
2. Reload extension in `chrome://extensions/`
3. Navigate to test webpage
4. Open DevTools (F12) for console logs
5. Check background worker console for API debugging

### Future Improvements

- Multi-language support
- ML-based claim detection
- Additional fact-check sources
- Firefox/Safari support
- User feedback integration
