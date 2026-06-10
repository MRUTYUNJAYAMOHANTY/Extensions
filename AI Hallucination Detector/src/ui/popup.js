/**
 * Popup script for UI interactions
 */

const scannerToggle = document.getElementById('scannerToggle');
const statusIndicator = document.getElementById('statusIndicator');
const statusText = document.getElementById('statusText');
const clearBtn = document.getElementById('clearBtn');
const rescanBtn = document.getElementById('rescanBtn');
const openSettings = document.getElementById('openSettings');

// Load saved state
chrome.storage.sync.get(['scannerEnabled'], (items) => {
  scannerToggle.checked = items.scannerEnabled !== false;
  updateStatusIndicator(scannerToggle.checked);
});

// Toggle scanner
scannerToggle.addEventListener('change', () => {
  const enabled = scannerToggle.checked;
  chrome.storage.sync.set({ scannerEnabled: enabled });

  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'toggleScanning', enabled }, (response) => {
      updateStatusIndicator(enabled);
    });
  });
});

// Clear highlights
clearBtn.addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'clearHighlights' }, (response) => {
      console.log('Highlights cleared');
    });
  });
});

// Rescan page
rescanBtn.addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    chrome.tabs.sendMessage(tabs[0].id, { action: 'toggleScanning', enabled: true }, (response) => {
      console.log('Page rescanned');
    });
  });
});

// Open settings
openSettings.addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

// Update status indicator
function updateStatusIndicator(enabled) {
  if (enabled) {
    statusIndicator.classList.remove('inactive');
    statusText.textContent = 'Scanner active on this page';
  } else {
    statusIndicator.classList.add('inactive');
    statusText.textContent = 'Scanner paused';
  }
}

// Get scan status from content script
chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  chrome.tabs.sendMessage(tabs[0].id, { action: 'getScanStatus' }, (response) => {
    if (response && response.processingCount >= 0) {
      document.getElementById('claimsCount').textContent = response.processingCount;
    }
  });
});
