/**
 * Utility functions for AI Hallucination Detector
 */

/**
 * Sanitize text for display (prevent XSS)
 */
export function sanitizeText(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

/**
 * Extract domain from URL
 */
export function extractDomain(url) {
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch {
    return url;
  }
}

/**
 * Calculate similarity between two strings (0-1)
 */
export function calculateSimilarity(str1, str2) {
  const s1 = str1.toLowerCase().split(' ');
  const s2 = str2.toLowerCase().split(' ');
  
  const matches = s1.filter(word => s2.includes(word)).length;
  const maxLen = Math.max(s1.length, s2.length);
  
  return matches / maxLen;
}

/**
 * Format confidence score for display
 */
export function formatConfidence(score) {
  const percent = Math.round(score * 100);
  if (percent >= 75) return { level: 'High', color: '#4caf50' };
  if (percent >= 50) return { level: 'Medium', color: '#ff9800' };
  return { level: 'Low', color: '#f44336' };
}

/**
 * Debounce function
 */
export function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

/**
 * Format date for display
 */
export function formatDate(date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(date));
}

/**
 * Truncate text to max length with ellipsis
 */
export function truncate(text, maxLength = 100) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength - 3) + '...';
}

/**
 * Check if claim is a common false statement pattern
 */
export function matchesKnownFalsePattern(claim) {
  const falsePatterns = [
    /\d+\s+(states|provinces|countries)/i,
    /India has \d+ states/i,
    /USA has \d+ states(?! and territories)/i
  ];
  
  return falsePatterns.some(pattern => pattern.test(claim));
}

/**
 * Get claim category
 */
export function getClaimCategory(claim) {
  if (/(\d+\s+)?(states?|cities?|countries?|capitals?)/i.test(claim)) return 'geography';
  if (/(\d{4}|century|year)/i.test(claim)) return 'history';
  if (/(population|area|size|capital)/i.test(claim)) return 'statistics';
  if (/(president|government|minister)/i.test(claim)) return 'politics';
  if (/(species|animal|plant)/i.test(claim)) return 'biology';
  return 'general';
}

/**
 * Validate API key format
 */
export function validateApiKey(key, type = 'google') {
  if (!key) return { valid: false, error: 'API key is required' };
  
  if (type === 'google') {
    if (!/^[a-zA-Z0-9_-]{39,}$/.test(key)) {
      return { valid: false, error: 'Invalid Google API key format' };
    }
  }
  
  if (key.length < 10) {
    return { valid: false, error: 'API key too short' };
  }
  
  return { valid: true };
}

/**
 * Convert rating to emoji
 */
export function getRatingEmoji(rating) {
  const emojiMap = {
    'TRUE': '✅',
    'MOSTLY TRUE': '✔️',
    'UNKNOWN': 'ℹ️',
    'MOSTLY FALSE': '⚠️',
    'FALSE': '❌'
  };
  return emojiMap[rating] || '❓';
}
