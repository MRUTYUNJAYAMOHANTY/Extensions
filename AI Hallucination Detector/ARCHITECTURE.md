# Project Architecture & Code Overview

## Extension Flow Diagram

```
┌─────────────────────────────────────────────────────────────┐
│  User Browsing Webpage                                      │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│  Content Script (src/scripts/content.js)                   │
│  ├─ Scans page text                                        │
│  ├─ Extracts factual claims (pattern matching)            │
│  ├─ Sends claims to background worker                    │
│  └─ Highlights suspicious claims                         │
└─────────────────────────────────────────────────────────────┘
                           ↓
┌─────────────────────────────────────────────────────────────┐
│  Background Service Worker (src/scripts/background.js)     │
│  ├─ Receives claim verification requests                  │
│  ├─ Queries fact-check APIs                              │
│  ├─ Caches results                                        │
│  └─ Returns confidence scores                            │
└─────────────────────────────────────────────────────────────┘
                           ↓
        ┌────────┬─────────┴─────────┬────────┐
        ↓        ↓                   ↓        ↓
   Google FC  Wikipedia         Custom API   Cache
```

## Key Components

### 1. Manifest (manifest.json)
**Role**: Extension configuration
- Declares permissions
- Defines content scripts
- Links UI pages
- Sets icons

### 2. Content Script (src/scripts/content.js)
**Runs on**: Every webpage user visits
**Responsibilities**:
- Extract text from DOM
- Identify potential claims
- Highlight suspicious text
- Show interactive tooltips
- Listen for user actions (toggle, clear, rescan)

**Key Functions**:
- `scanPageContent()`: Main scanning logic
- `extractClaims()`: Pattern-based claim detection
- `factCheckClaim()`: Request verification from background
- `highlightClaim()`: Add visual highlights to page
- `showTooltip()`: Display verification results

### 3. Background Service Worker (src/scripts/background.js)
**Runs on**: Background, independent of content script
**Responsibilities**:
- Handle fact-checking API calls
- Manage result caching (15 min TTL)
- Process multiple sources in parallel
- Return verification results

**Key Functions**:
- `factCheckClaim()`: Main verification logic
- `checkGoogleFactCheck()`: Query Google Fact Check API
- `checkWikipedia()`: Search Wikipedia
- `ratingToConfidence()`: Convert ratings to scores

### 4. Popup UI (src/ui/popup.html/js)
**Shows**: When user clicks extension icon
**Features**:
- Toggle scanning on/off
- Display page statistics
- Quick action buttons
- Access to settings

**Key Functions**:
- `updateStatusIndicator()`: Show scan status
- Event listeners for buttons

### 5. Options Page (src/ui/options.html/js)
**Shows**: When user clicks "Settings"
**Features**:
- API key configuration
- Scanning behavior settings
- Display preferences
- Privacy controls

**Key Functions**:
- `loadSettings()`: Load from Chrome storage
- `saveSettings()`: Save to Chrome storage
- Validation for user inputs

### 6. Styling (src/ui/highlight.css)
**Applies to**: Page content
- Highlight visual styling
- Tooltip appearance
- Responsive layouts

## Data Flow Examples

### Example 1: User Visits Website
```
1. Content script loads on page
2. MutationObserver detects page content
3. scanPageContent() extracts all text nodes
4. extractClaims() finds potential claims using regex
5. For each claim:
   - Send message: {action: 'factCheck', claim: 'claim text'}
   - Background worker receives message
   - Queries Google Fact Check + Wikipedia in parallel
   - Returns confidence score
   - Content script highlights if score < threshold
6. User sees highlighted claims with interactive tooltips
```

### Example 2: User Toggles Scanner Off
```
1. User clicks toggle in popup
2. Popup sends: {action: 'toggleScanning', enabled: false}
3. Content script receives message
4. Sets isEnabled = false
5. Scanner stops processing new content
6. User can click "Clear Highlights" to remove existing ones
```

### Example 3: User Clicks Settings
```
1. User clicks "Open Settings" in popup
2. chrome.runtime.openOptionsPage() called
3. options.html loads in new tab
4. options.js calls loadSettings()
5. Loads from chrome.storage.sync
6. User modifies settings
7. Clicks "Save Settings"
8. Saves to chrome.storage.sync
9. All tabs notified of settings change
```

## Storage & Caching

### Chrome Storage API

**Three storage types used**:

1. **chrome.storage.sync**
   - User settings (API keys, preferences)
   - Synced across user's Chrome browsers
   - Persistent until cleared

2. **chrome.storage.local**
   - Not used currently (could add for cache)
   - Local to this browser/profile only

3. **In-memory Cache** (Background worker)
   - Verification results
   - 15 minute TTL
   - Cleared automatically

### Cache Structure
```javascript
cache.set('claim_india has 28 states', {
  data: {
    claim: 'India has 28 states',
    sources: [
      {source: 'Google Fact Check', confidence: 0.15, rating: 'FALSE'},
      {source: 'Wikipedia', confidence: 0.10, matchPercentage: 0.10}
    ],
    confidenceScore: 0.15,
    isLikelyHallucination: true,
    checked: '2024-01-01T10:30:00Z'
  },
  timestamp: 1704110400000
})
```

## Configuration Objects

### User Settings Structure
```javascript
{
  googleApiKey: '',           // Optional: Google Fact Check API key
  customApiUrl: '',           // Optional: Custom fact-check API
  minClaimLength: 10,         // Minimum characters to consider as claim
  maxClaimLength: 300,        // Maximum characters in claim
  confidenceThreshold: 50,    // Only highlight if below this %
  scanOnPageLoad: true,       // Auto-scan on page load
  scanDynamicContent: true,   // Monitor for added content
  highlightColor: '#fff3cd',  // CSS color for highlights
  showTooltips: true,         // Show hover tooltips
  showConfidenceScore: true,  // Display confidence %
  anonymizeRequests: true,    // Remove URLs from API calls
  storeResults: true,         // Cache results locally
  dataRetention: 15           // Days to keep cached data
}
```

## Key Design Decisions

### Why Pattern Matching Over ML?
- **Simpler**: No model files, fewer dependencies
- **Faster**: No ML inference overhead
- **Privacy**: All processing done locally
- **Trade-off**: Less accurate on complex claims

### Why Service Worker Over Background Page?
- **Modern**: Chrome Manifest V3 requirement
- **Efficient**: Suspends when idle
- **Secure**: Better isolation from content

### Why Multiple Fact-Check Sources?
- **Accuracy**: Compare results across sources
- **Redundancy**: If one API fails, others work
- **Transparency**: Users see multiple perspectives

### Why Cache Results?
- **Performance**: Instant results for repeated claims
- **Efficiency**: Reduces API calls
- **Cost**: Fewer API calls = lower quota usage

## Performance Considerations

### Content Script Optimization
- Uses TreeWalker for efficient DOM traversal
- Debounces MutationObserver to avoid spam
- Limits concurrent fact-checks
- Processes text nodes in batches

### Background Worker Optimization
- Parallel API requests (Promise.allSettled)
- Result caching with TTL
- Minimal data transfer
- No heavy computations

### Memory Management
- Clears cache periodically
- Limits number of highlights on page
- Removes listeners when not needed
- Debounces frequently-fired events

## Extension Lifecycle

```
┌──────────────────────────────────────────────┐
│ 1. User installs or reloads extension      │
│    └─ manifest.json parsed                 │
│    └─ Permissions requested                │
└──────────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────────┐
│ 2. Background service worker starts        │
│    └─ Listens for messages from content   │
│    └─ Cache initialized                   │
└──────────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────────┐
│ 3. User navigates to webpage               │
│    └─ Content script injects              │
│    └─ DOM scanning begins                 │
└──────────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────────┐
│ 4. Extension active & scanning              │
│    └─ Handles user interactions            │
│    └─ Updates storage                      │
└──────────────────────────────────────────────┘
                    ↓
┌──────────────────────────────────────────────┐
│ 5. Service worker suspends when idle       │
│    └─ Wakes up on message                  │
│    └─ Cache remains in memory              │
└──────────────────────────────────────────────┘
```

## Common Issues & Solutions

### Content Script Not Running
**Cause**: Permission issues or URL exclusions
**Solution**: Check manifest permissions, check chrome://extensions/ error log

### API Calls Failing
**Cause**: Missing API key, network error, CORS
**Solution**: Check API key, verify network, check console logs

### Highlights Not Appearing
**Cause**: Pattern not matching, threshold too high
**Solution**: Lower threshold, check minimum length settings

### Extension Too Slow
**Cause**: Too many claims, too many API calls
**Solution**: Increase minimum length, disable dynamic scanning, check cache

## Testing Checklist

- [ ] Load unpacked extension in Chrome
- [ ] Verify icons display correctly
- [ ] Test on major news website
- [ ] Check browser console for errors
- [ ] Toggle scanner on/off
- [ ] Clear highlights
- [ ] Rescan page
- [ ] Open settings, save settings
- [ ] Test with API key added
- [ ] Test with API key removed
- [ ] Check tooltip displays on hover
- [ ] Verify confidence scores update
- [ ] Test on dynamic content page
- [ ] Monitor background worker console

---

**For more details, see individual source files with detailed comments.**
