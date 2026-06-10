/**
 * Options page script
 */

const DEFAULT_SETTINGS = {
  googleApiKey: '',
  customApiUrl: '',
  minClaimLength: 10,
  maxClaimLength: 300,
  confidenceThreshold: 50,
  scanOnPageLoad: true,
  scanDynamicContent: true,
  highlightColor: '#fff3cd',
  showTooltips: true,
  showConfidenceScore: true,
  anonymizeRequests: true,
  storeResults: true,
  dataRetention: 15
};

const saveBtn = document.getElementById('saveBtn');
const resetBtn = document.getElementById('resetBtn');
const statusMessage = document.getElementById('statusMessage');

// Load saved settings on page load
document.addEventListener('DOMContentLoaded', loadSettings);

// Save settings
saveBtn.addEventListener('click', saveSettings);

// Reset to defaults
resetBtn.addEventListener('click', resetSettings);

/**
 * Load settings from storage
 */
function loadSettings() {
  chrome.storage.sync.get(DEFAULT_SETTINGS, (items) => {
    Object.keys(DEFAULT_SETTINGS).forEach(key => {
      const element = document.getElementById(key);
      if (!element) return;

      if (element.type === 'checkbox') {
        element.checked = items[key];
      } else if (element.type === 'number') {
        element.value = items[key];
      } else {
        element.value = items[key];
      }
    });
  });
}

/**
 * Save settings to storage
 */
function saveSettings() {
  const settings = {};

  Object.keys(DEFAULT_SETTINGS).forEach(key => {
    const element = document.getElementById(key);
    if (!element) return;

    if (element.type === 'checkbox') {
      settings[key] = element.checked;
    } else if (element.type === 'number') {
      settings[key] = parseInt(element.value, 10);
    } else {
      settings[key] = element.value;
    }
  });

  chrome.storage.sync.set(settings, () => {
    showStatus('✓ Settings saved successfully!', 'success');
    
    // Notify all tabs of settings change
    chrome.tabs.query({}, (tabs) => {
      tabs.forEach(tab => {
        chrome.tabs.sendMessage(tab.id, { action: 'settingsUpdated', settings }, () => {
          // Ignore errors from tabs that don't have content script
        });
      });
    });
  });
}

/**
 * Reset to default settings
 */
function resetSettings() {
  if (confirm('Are you sure you want to reset all settings to defaults?')) {
    chrome.storage.sync.clear(() => {
      loadSettings();
      showStatus('✓ Settings reset to defaults!', 'success');
    });
  }
}

/**
 * Show status message
 */
function showStatus(message, type = 'success') {
  statusMessage.textContent = message;
  statusMessage.className = `status-message ${type}`;
  
  setTimeout(() => {
    statusMessage.classList.remove('success', 'error');
  }, 3000);
}

// Validate threshold on change
document.getElementById('confidenceThreshold').addEventListener('change', (e) => {
  const value = parseInt(e.target.value, 10);
  if (value < 0) e.target.value = 0;
  if (value > 100) e.target.value = 100;
});

// Validate claim lengths
document.getElementById('minClaimLength').addEventListener('change', (e) => {
  const min = parseInt(e.target.value, 10);
  const maxElement = document.getElementById('maxClaimLength');
  const max = parseInt(maxElement.value, 10);
  
  if (min > max) {
    e.target.value = max - 10;
    showStatus('Min length cannot be greater than max length', 'error');
  }
});

document.getElementById('maxClaimLength').addEventListener('change', (e) => {
  const max = parseInt(e.target.value, 10);
  const minElement = document.getElementById('minClaimLength');
  const min = parseInt(minElement.value, 10);
  
  if (max < min) {
    e.target.value = min + 10;
    showStatus('Max length cannot be less than min length', 'error');
  }
});
