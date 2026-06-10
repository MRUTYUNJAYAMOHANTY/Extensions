# Installation Guide 📦

## Quick Start (5 minutes)

### Prerequisites
- Chrome, Chromium, Edge, or Brave browser
- This extension folder

### Step-by-Step Installation

#### 1. Open Chrome Extensions Page
```
chrome://extensions/
```

#### 2. Enable Developer Mode
- Look for the toggle in the **top-right corner**
- Click to enable Developer mode

#### 3. Load the Extension
- Click **"Load unpacked"** button
- Navigate to the `Extension` folder
- Select and open it

#### 4. Extension Installed! ✓
- You'll see the extension appear in your toolbar
- Icon shows: 🔍 (if icons are working)

### Next Steps

1. **Pin the extension** to your toolbar for easy access
2. **Configure settings**:
   - Click the extension popup
   - Click "Open Settings"
   - Add API keys (optional)
3. **Test it**:
   - Visit a news website
   - Claims should be highlighted
   - Hover over highlights to see details

## Troubleshooting Installation

### Extension doesn't appear
- **Check**: Did you enable Developer mode?
- **Check**: Did you click "Load unpacked"?
- **Fix**: Refresh `chrome://extensions/` page

### Extension appears but disabled
- **Cause**: Manifest errors
- **Fix**: 
  1. Check Chrome console (F12)
  2. Look for red errors
  3. Fix manifest.json syntax

### Extension works but no icons
- **Cause**: Icon files missing
- **Fix**: Icons aren't required for functionality, but see "Creating Icons" section below

## Creating Extension Icons

The extension needs icon files in `public/icons/`:
- `icon-16.png` (16x16 pixels)
- `icon-48.png` (48x48 pixels)
- `icon-128.png` (128x128 pixels)

### Option 1: Use Online Generator
1. Go to: https://www.favicon-generator.org/
2. Upload a 128x128 image
3. Generate PNG files
4. Download and place in `public/icons/` folder

### Option 2: Create Simple Icons
Using any image editor, create simple icons with:
- A magnifying glass (🔍) symbol
- Color: Purple (#667eea) or your preference
- Transparent background (PNG)

### Option 3: Command Line (ImageMagick)
```bash
# Requires ImageMagick installed
convert -size 128x128 xc:#667eea -pointsize 80 -fill white -gravity center -annotate +0+0 '🔍' icon-128.png
convert -resize 48x48 icon-128.png icon-48.png
convert -resize 16x16 icon-128.png icon-16.png
```

## Development Installation

For active development, use the same process but keep the folder open:

1. Load unpacked extension
2. Keep VS Code open with the extension folder
3. After making changes:
   - Save files
   - Go to `chrome://extensions/`
   - Click the ↻ **reload** button for this extension
   - Refresh any pages testing the extension

## Installing on Other Browsers

### Chrome (✓ Native Support)
See above - standard installation

### Chromium
Same process as Chrome:
- `chromium://extensions/`
- Enable Developer mode
- Load unpacked

### Microsoft Edge
1. Open `edge://extensions/`
2. Enable Developer mode
3. Click "Load unpacked"
4. Select extension folder

### Brave
1. Open `brave://extensions/`
2. Enable Developer mode
3. Click "Load unpacked"
4. Select extension folder

### Firefox
**Note**: Firefox uses Manifest V2, not V3. Conversion needed.
- Install Web-ext: `npm install -g web-ext`
- Run: `web-ext run -s .` (requires V2 manifest)

## Uninstalling

### Remove from Chrome
1. Go to `chrome://extensions/`
2. Find the extension
3. Click the **trash icon** 🗑️

### Reinstalling
- Follow the installation steps again
- Your settings will be lost (unless backed up)

## Getting Help

If installation fails:

1. **Check the manifest.json** for syntax errors
2. **Look at Chrome console** (F12) for error messages
3. **Verify file structure** matches expected layout
4. **Check permissions** in manifest.json
5. **Reload the extension** after fixing issues

## Next: Getting Started with Scanning

Once installed, see the main README.md for:
- How to use the extension
- Configuration options
- Fact-checking results interpretation
