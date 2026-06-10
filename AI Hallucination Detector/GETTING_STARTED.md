# Getting Started Guide 🚀

## First Time Setup

### 1. Install the Extension (5 minutes)

Follow the [INSTALLATION.md](INSTALLATION.md) guide to load the extension in Chrome.

### 2. Configure Settings (Optional - 3 minutes)

For enhanced fact-checking accuracy, add API keys:

1. Click the extension icon 🔍
2. Click "Open Settings"
3. Scroll to "📡 API Configuration"
4. Add Google Fact Check API key (optional):
   - Get free key: https://developers.google.com/fact-check/tools/api
   - Paste into the field

### 3. Verify It's Working

1. Navigate to a news website (e.g., BBC, Reuters, CNN)
2. You should see text highlighted in yellow/orange
3. Hover over highlighted text to see verification details
4. If nothing highlights:
   - Check popup - ensure "Enable Scanning" is ON
   - Reload the page
   - Check browser console (F12) for errors

## Basic Usage

### Scanning Page Content

**Automatic**: The extension scans when you load a page
- Look for yellow/orange highlights on factual claims
- Tooltips appear when you hover over highlights

**Manual**: Use the popup to control scanning
- Click extension icon to open popup
- Click "Rescan Page" to re-check all claims
- Click "Clear Highlights" to remove highlights

### Understanding Highlights

#### Yellow/Orange Background = Unverified or Suspicious
- **Meaning**: Claim couldn't be verified or contradicts sources
- **Action**: Click to see details, verify with original sources
- **Confidence**: Shown in tooltip (0-100%)

#### No Highlight = Verified or Not Detected
- **Meaning**: Claim appears accurate or wasn't identified as a claim
- **Action**: No action needed
- **Note**: Extension uses pattern matching, may miss some claims

### Interpreting Confidence Scores

```
90-100% ✅ : Likely Accurate
  └─ Verified by multiple sources

70-89% ✔️ : Mostly Accurate  
  └─ Verified with minor caveats

50-69% ℹ️ : Unverified
  └─ No clear consensus found

20-49% ⚠️ : Likely Incorrect
  └─ Contradicts most sources

0-19% ❌ : Probably False
  └─ Strongly contradicted
```

## Examples

### Example 1: Geography Claim
```
Claim on page: "India has 28 states"
⚠️ Likely incorrect
Confidence: 15%

Why: India actually has 28 states AND 8 union territories
(total 36 administrative divisions)
```

### Example 2: Recent News
```
Claim on page: "XYZ company was founded in 2020"
ℹ️ Unverified  
Confidence: 50%

Why: Claim is recent or not in Wikipedia. Verify directly
with official company sources.
```

### Example 3: Well-Known Fact
```
Claim on page: "Earth is the third planet from the Sun"
✅ Likely accurate
Confidence: 95%

Why: Verified by multiple astronomical sources
```

## Common Tasks

### Turn off extension temporarily
1. Click extension icon
2. Uncheck "Enable Scanning"
3. Toggle back on when ready

### Clear highlights on current page
1. Click extension icon
2. Click "Clear Highlights"
3. Highlights removed immediately

### Adjust highlighting sensitivity
1. Click extension icon → "Open Settings"
2. Change "Confidence Threshold" slider
3. Lower = more highlights, Higher = fewer highlights

### Change highlight color
1. Click extension icon → "Open Settings"
2. Find "Highlight Color" setting
3. Click color field and choose color
4. Click "Save Settings"

### View cache statistics
1. Right-click extension icon
2. Click "Options"
3. See "Privacy & Data" section
4. Cache info shown at bottom

## Troubleshooting

### No highlights appearing

**Problem**: Extension loaded but no claims highlighted
**Solutions**:
1. Check if "Enable Scanning" is ON
2. Reload page with F5
3. Try a website with obvious claims (news site)
4. Check minimum claim length in Settings (too high?)
5. Check browser console (F12 → Console tab) for errors

### Extension too slow / high CPU usage

**Problem**: Browser feeling slow with extension enabled
**Solutions**:
1. Increase minimum claim length in Settings
2. Disable "Scan dynamically added content"
3. Turn off extension on specific sites
4. Clear cache (Settings → Privacy & Data → Clear)

### Can't see tooltips

**Problem**: Hover over highlight but no tooltip appears
**Solutions**:
1. Check "Show tooltips" enabled in Settings
2. Try hovering longer (slight delay)
3. Some websites may block tooltips with CSS
4. Check browser console for JavaScript errors

### False positives (incorrect flags)

**Problem**: Extension is highlighting true statements as suspicious
**Solutions**:
1. Very recent information may not be in fact-check databases
2. Context-dependent claims (about specific events) harder to verify
3. Increase confidence threshold in Settings to reduce false flags
4. Always verify important info with primary sources

## Advanced Configuration

### Fine-tune Claim Detection

In Settings → Scanning Behavior:

| Setting | Range | Recommendation |
|---------|-------|-----------------|
| Min Length | 5-100 | 10-20 chars for speed |
| Max Length | 50-500 | 200-300 for accuracy |
| Confidence Threshold | 0-100% | 50-70% for balance |

### Privacy-First Scanning

In Settings → Privacy & Data:

- ✓ Check "Anonymize API requests" (removes URLs)
- ✓ Check "Cache verification results" (faster, local)
- Set "Data Retention" to 7-15 days

### Disable on Certain Sites

Using Chrome's extension permissions:
1. Right-click extension icon
2. Select "Manage extension"
3. Site access → "On specific sites"
4. Add/remove sites as needed

## Keyboard Shortcuts

Add custom shortcuts:
1. Go to `chrome://extensions/`
2. Scroll down, find "Keyboard shortcuts"
3. Set shortcuts (requires permissions update)

Example shortcuts:
- Ctrl+Shift+H: Clear highlights
- Ctrl+Shift+R: Rescan page

## Reporting Issues

Found a bug or false positive? Help improve the extension:

1. **For bugs**: 
   - Open browser console (F12)
   - Copy any error messages
   - Report with website URL where it occurred

2. **For false positives**:
   - Note the claim and your correction
   - Include source verifying correct info
   - Report with website context

## Next Steps

- Read [README.md](README.md) for full documentation
- Check [API Integration](README.md#api-integration) section
- Explore Settings for more customization options
- Join community to share feedback

## Need Help?

1. **Check FAQ** in README.md
2. **Read troubleshooting** section above
3. **View browser console** for detailed error logs
4. **Open issue** on GitHub

---

**Happy fact-checking! 🔍**
