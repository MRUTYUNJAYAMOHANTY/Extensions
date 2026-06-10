/**
 * Content Script for AI Hallucination Detector
 * Runs on webpages to detect and extract factual claims
 */

// Configuration
const CONFIG = {
  minClaimLength: 10,
  maxClaimLength: 300,
  debounceDelay: 500,
  highlightClass: 'ahd-highlight'
};

// State
let isEnabled = true;
let processingClaims = new Set();
let debounceTimer = null;

// Listen for messages from popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'toggleScanning') {
    isEnabled = request.enabled;
    sendResponse({ status: 'toggled', enabled: isEnabled });
    if (isEnabled) {
      scanPageContent();
    }
  } else if (request.action === 'getScanStatus') {
    sendResponse({ isEnabled, processingCount: processingClaims.size });
  } else if (request.action === 'clearHighlights') {
    clearAllHighlights();
    sendResponse({ status: 'cleared' });
  }
});

/**
 * Scan page for potential claims on page load
 */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', scanPageContent);
} else {
  scanPageContent();
}

/**
 * Monitor for dynamic content changes
 */
const observer = new MutationObserver(() => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(scanPageContent, CONFIG.debounceDelay);
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
  characterData: true,
  characterDataOldValue: true
});

/**
 * Main scanning function
 */
function scanPageContent() {
  if (!isEnabled) return;

  const textNodes = getTextNodes(document.body);
  const claims = extractClaims(textNodes);

  claims.forEach(claim => {
    if (!processingClaims.has(claim)) {
      processingClaims.add(claim);
      factCheckClaim(claim);
    }
  });
}

/**
 * Extract all text nodes from DOM
 */
function getTextNodes(element, textNodes = []) {
  for (const node of element.childNodes) {
    if (node.nodeType === Node.TEXT_NODE) {
      const text = node.textContent.trim();
      if (text.length > CONFIG.minClaimLength) {
        textNodes.push(node);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      // Skip script, style, and meta tags
      if (!['SCRIPT', 'STYLE', 'META', 'LINK'].includes(node.tagName)) {
        getTextNodes(node, textNodes);
      }
    }
  }
  return textNodes;
}

/**
 * Extract potential factual claims from text
 */
function extractClaims(textNodes) {
  const claims = new Set();
  const claimPatterns = [
    /(?:^|\s)([A-Z][^.!?]*(?:has|have|is|are|was|were|claim|said|stated|noted)[^.!?]*[.!?])/g,
    /(?:^|\s)([A-Z][^.!?]*(?:\d+)[^.!?]*[.!?])/g,
    /(?:^|\s)([A-Z][A-Z][^.!?]*(?:country|state|city|capital|president)[^.!?]*[.!?])/g
  ];

  textNodes.forEach(node => {
    const text = node.textContent;
    claimPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const claim = match[1].trim();
        if (claim.length >= CONFIG.minClaimLength && claim.length <= CONFIG.maxClaimLength) {
          claims.add(claim);
        }
      }
    });
  });

  return Array.from(claims);
}

/**
 * Send claim to background worker for fact-checking
 */
function factCheckClaim(claim) {
  chrome.runtime.sendMessage(
    { action: 'factCheck', claim, context: document.title },
    (response) => {
      if (response && response.success) {
        handleFactCheckResult(claim, response.data);
      }
      processingClaims.delete(claim);
    }
  );
}

/**
 * Handle fact-check results and highlight page
 */
function handleFactCheckResult(claim, result) {
  if (result.isLikelyHallucination || result.confidenceScore < 0.5) {
    highlightClaim(claim, result);
  }
}

/**
 * Highlight suspicious claims on page
 */
function highlightClaim(claim, result) {
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    null,
    false
  );

  let node;
  const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escapeRegex(claim)}\\b`, 'gi');

  while ((node = walker.nextNode())) {
    if (regex.test(node.textContent)) {
      const span = document.createElement('span');
      span.className = CONFIG.highlightClass;
      span.dataset.claim = claim;
      span.dataset.confidence = result.confidenceScore;
      span.dataset.isHallucination = result.isLikelyHallucination;
      
      span.innerHTML = highlightText(node.textContent, claim);
      span.addEventListener('mouseenter', (e) => showTooltip(e, result));
      span.addEventListener('mouseleave', hideTooltip);
      
      node.parentNode.replaceChild(span, node);
    }
  }
}

/**
 * Highlight matching text within node
 */
function highlightText(text, claim) {
  const escapeHtml = (str) => {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  };

  const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escapeRegex(claim)})`, 'gi');
  
  return escapeHtml(text).replace(regex, '<mark class="ahd-suspicious">$1</mark>');
}

/**
 * Show tooltip with fact-check info
 */
function showTooltip(event, result) {
  let tooltip = document.getElementById('ahd-tooltip');
  if (!tooltip) {
    tooltip = document.createElement('div');
    tooltip.id = 'ahd-tooltip';
    tooltip.className = 'ahd-tooltip';
    document.body.appendChild(tooltip);
  }

  const confidencePercent = Math.round(result.confidenceScore * 100);
  const statusIcon = result.isLikelyHallucination ? '⚠️' : 'ℹ️';
  const statusText = result.isLikelyHallucination ? 'Likely Incorrect' : 'Unverified';

  tooltip.innerHTML = `
    <div class="ahd-tooltip-content">
      <div class="ahd-status">${statusIcon} ${statusText}</div>
      <div class="ahd-confidence">Confidence: ${confidencePercent}%</div>
      ${result.sources.length > 0 ? `
        <div class="ahd-sources">
          <strong>Sources:</strong>
          ${result.sources.map(s => `<div class="ahd-source-item">${s.source}</div>`).join('')}
        </div>
      ` : ''}
    </div>
  `;

  const rect = event.target.getBoundingClientRect();
  tooltip.style.position = 'fixed';
  tooltip.style.top = (rect.top - 100) + 'px';
  tooltip.style.left = (rect.left) + 'px';
  tooltip.style.display = 'block';
  tooltip.style.zIndex = '10000';
}

/**
 * Hide tooltip
 */
function hideTooltip() {
  const tooltip = document.getElementById('ahd-tooltip');
  if (tooltip) tooltip.style.display = 'none';
}

/**
 * Clear all highlights
 */
function clearAllHighlights() {
  document.querySelectorAll(`mark.ahd-suspicious`).forEach(mark => {
    const text = mark.textContent;
    mark.replaceWith(text);
  });
  const tooltip = document.getElementById('ahd-tooltip');
  if (tooltip) tooltip.remove();
}
