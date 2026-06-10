# AI Hallucination Detector 🔍

A powerful Chrome browser extension that detects suspicious claims and potential AI hallucinations in web content by cross-checking statements against multiple fact-checking sources.

## Features ✨

- **Automatic Claim Detection**: Intelligently identifies factual claims on webpages
- **Multi-Source Verification**: Cross-checks claims with:
  - Google Fact Check API
  - Wikipedia
  - Custom fact-checking APIs
- **Confidence Scoring**: Shows confidence levels for each claim (0-100%)
- **Visual Highlighting**: Highlights suspicious statements with color-coded warnings
- **Interactive Tooltips**: Hover over claims to see verification details
- **Smart Caching**: Caches results for improved performance
- **Customizable Settings**: Configure scanning behavior and display options
- **Privacy-Focused**: Option to anonymize API requests

## Installation 📦

### Development Mode (Chrome/Chromium)

1. Clone or download this repository
2. Open `chrome://extensions/` in Chrome
3. Enable **Developer mode** (toggle in top-right corner)
4. Click **Load unpacked** and select the extension folder
5. The extension will appear in your Chrome toolbar

### For Distribution

This extension can be packaged for:
- **Chrome Web Store** - Submit via Chrome Developer Dashboard
- **Firefox** - Convert to Manifest V2 and submit to addons.mozilla.org
- **Edge** - Submit to Microsoft Edge Add-ons

## How It Works 🔬

### Claim Detection
The extension scans webpage content and identifies potential factual claims using pattern matching for:
- Claims with numerical data ("40 states", "2024")
- Location/geographic claims
- Statements with attribution verbs ("said", "claimed", "stated")
- Named entities (countries, cities, capitals)

### Fact-Checking Process
1. **Extract claims** from visible webpage text
2. **Query multiple sources** simultaneously for verification
3. **Analyze results** and compute confidence scores
4. **Highlight suspicious claims** based on confidence threshold
5. **Cache results** for performance

### Confidence Scoring
- **90-100%**: Likely accurate (verified by sources)
- **70-89%**: Mostly accurate (partial verification)
- **50-69%**: Unverified (no clear consensus)
- **20-49%**: Likely inaccurate (contradicts sources)
- **0-19%**: Probably false (strongly contradicted)

## Configuration ⚙️

### API Keys

**Google Fact Check API** (Optional)
- Get free API key: https://developers.google.com/fact-check/tools/api
- Add to extension settings to enhance accuracy

**Wikipedia** (Built-in)
- Free, no API key needed
- Provides context and snippet matching

### Scanning Settings

Open the extension options to customize:

| Setting | Default | Description |
|---------|---------|-------------|
| Min Claim Length | 10 chars | Skip very short text |
| Max Claim Length | 300 chars | Skip very long text |
| Confidence Threshold | 50% | Only highlight below this |
| Auto-scan | On | Scan when page loads |
| Dynamic Content | On | Scan newly added content |
| Show Tooltips | On | Display verification on hover |

### Display Settings

- **Highlight Color**: Customize the background color of flagged claims
- **Confidence Scores**: Show/hide confidence percentages
- **Tooltip Display**: Show/hide verification details

### Privacy Settings

- **Anonymize Requests**: Strip identifying info from API calls
- **Store Results**: Cache verification results locally
- **Data Retention**: How long to keep cached results (1-90 days)

## Usage 🚀

### Basic Usage

1. **Enable the extension** in the popup (default: enabled)
2. **Browse normally** - the extension scans in the background
3. **Hover over highlighted text** to see verification details
4. **Click "Clear Highlights"** to remove highlights
5. **Click "Rescan Page"** to re-check all claims

### Keyboard Shortcuts

(Optional - can be added to manifest.json)
- `Ctrl+Shift+D`: Toggle extension on/off
- `Ctrl+Shift+H`: Clear highlights
- `Ctrl+Shift+R`: Rescan current page

## File Structure 📁

```
Extension/
├── manifest.json              # Extension configuration
├── package.json              # Package metadata
├── README.md                 # This file
├── .gitignore               # Git ignore rules
├── src/
│   ├── scripts/
│   │   ├── background.js     # Background service worker (fact-checking API calls)
│   │   └── content.js        # Content script (claim detection, highlighting)
│   ├── ui/
│   │   ├── popup.html        # Popup UI (scanner controls)
│   │   ├── popup.js          # Popup interactions
│   │   ├── options.html      # Settings page
│   │   ├── options.js        # Settings management
│   │   └── highlight.css     # Highlighting styles
│   └── utils/
│       └── [future utility modules]
└── public/
    └── icons/               # Extension icons (16x16, 48x48, 128x128)
```

## API Integration 🔌

### Supported Fact-Check APIs

#### Google Fact Check
```javascript
GET https://www.googleapis.com/fact_check/v1/claims:search
Parameters:
  - query: string (claim to check)
  - key: string (API key)
```

#### Wikipedia
```javascript
GET https://en.wikipedia.org/w/api.php
Parameters:
  - action: query
  - srsearch: string (keywords to search)
  - format: json
```

### Custom API Support

Add your own fact-checking API by:
1. Going to extension settings
2. Entering custom API URL
3. Extension will send claims to your API

Expected response format:
```json
{
  "verified": boolean,
  "confidence": 0.0-1.0,
  "source": "API Name",
  "details": "string"
}
```

## Development 👨‍💻

### Project Structure

- **Manifest v3**: Modern Chrome extension API
- **Service Workers**: Asynchronous fact-checking
- **Content Scripts**: DOM manipulation and highlighting
- **Storage API**: Persistent user settings and cache

### Building & Testing

1. **Load unpacked extension** in Chrome for testing
2. **Use Chrome DevTools** to debug content scripts and background worker
3. **Check "Errors" tab** in `chrome://extensions/` for console logs
4. **Test with various webpages** containing different claim types

### Debug Mode

To enable detailed logging:
1. Open `src/scripts/background.js`
2. Uncomment `console.log()` statements
3. Reload extension
4. Check background service worker console in `chrome://extensions/`

## Troubleshooting 🔧

### Extension not scanning
- **Issue**: Claims not being highlighted
- **Solution**: 
  1. Check if extension is enabled in popup
  2. Reload the webpage
  3. Verify minimum claim length in settings
  4. Check browser console for errors

### Slow performance
- **Issue**: Extension is slowing down page loading
- **Solution**:
  1. Increase minimum claim length to reduce scans
  2. Disable dynamic content scanning if not needed
  3. Clear cache in settings
  4. Check network speed for API calls

### API errors
- **Issue**: "Failed to fact-check" messages
- **Solution**:
  1. Verify API keys are correct in settings
  2. Check internet connection
  3. Some websites block cross-origin requests (CORS)
  4. Use anonymous mode if anonymization is enabled

## Privacy & Security 🔒

- **No tracking**: Extension doesn't track users
- **Local processing**: Claims are processed locally first
- **Anonymous requests**: Option to anonymize API calls
- **Data retention**: Cached results deleted after specified period
- **No data sharing**: Results not shared with third parties
- **Open source**: Code is transparent and auditable

## Limitations ⚠️

- **No ML/NLP**: Uses simple pattern matching, not AI-powered claim detection
- **Source dependent**: Accuracy depends on fact-check API quality
- **Language**: Currently optimized for English text
- **CORS restrictions**: Some websites block API requests
- **Real-time**: Cannot verify very recent events immediately
- **Context**: Doesn't understand full context of complex claims

## Future Enhancements 🚀

- [ ] Multi-language support
- [ ] ML-based claim detection
- [ ] User feedback integration
- [ ] Custom fact-check sources per website
- [ ] Browser history analysis
- [ ] Firefox & Safari support
- [ ] Mobile extension version
- [ ] Integration with fact-checking organizations

## Contributing 🤝

Contributions welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License 📄

MIT License - See LICENSE file for details

## Support 💬

- **Issues**: Report bugs on GitHub
- **Feedback**: Share suggestions for improvements
- **Questions**: Check FAQ or open a discussion

## Citation 📚

If you use this extension in research, please cite:

```bibtex
@software{hallucination_detector_2024,
  title={AI Hallucination Detector},
  author={Your Name},
  year={2024},
  url={https://github.com/yourusername/ai-hallucination-detector}
}
```

## Disclaimer ⚖️

This extension provides **estimates only** and should not be considered authoritative. Always verify important information through official, trusted sources. The developers are not responsible for inaccuracies in fact-check results.

---

**Made with ❤️ to combat misinformation**
