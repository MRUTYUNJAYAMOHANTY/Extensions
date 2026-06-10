/**
 * Background Service Worker for AI Hallucination Detector
 * Handles fact-checking API calls and manages cache
 */

const FACT_CHECK_API = {
  GOOGLE: 'https://www.googleapis.com/fact_check/v1/claims:search',
  WIKIPEDIA: 'https://en.wikipedia.org/w/api.php'
};

// Cache for fact-check results (15 min TTL)
const cache = new Map();
const CACHE_TTL = 15 * 60 * 1000;

/**
 * Fetch claim verification from multiple sources
 */
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'factCheck') {
    factCheckClaim(request.claim, request.context)
      .then(result => sendResponse({ success: true, data: result }))
      .catch(error => sendResponse({ success: false, error: error.message }));
    return true; // Keep channel open for async response
  }
});

/**
 * Main fact-checking function
 */
async function factCheckClaim(claim, context = '') {
  const cacheKey = `claim_${claim.toLowerCase()}`;
  
  // Check cache first
  if (cache.has(cacheKey)) {
    const cached = cache.get(cacheKey);
    if (Date.now() - cached.timestamp < CACHE_TTL) {
      return cached.data;
    }
    cache.delete(cacheKey);
  }

  try {
    // Run multiple fact-check sources in parallel
    const [googleResult, wikipediaResult] = await Promise.allSettled([
      checkGoogleFactCheck(claim),
      checkWikipedia(claim)
    ]);

    const result = {
      claim,
      context,
      sources: [],
      confidenceScore: 0.5,
      isLikelyHallucination: false,
      checked: new Date().toISOString()
    };

    // Process Google Fact Check results
    if (googleResult.status === 'fulfilled' && googleResult.value) {
      result.sources.push(googleResult.value);
      result.confidenceScore = Math.max(result.confidenceScore, googleResult.value.confidence);
      if (googleResult.value.rating === 'FALSE' || googleResult.value.rating === 'MOSTLY FALSE') {
        result.isLikelyHallucination = true;
      }
    }

    // Process Wikipedia results
    if (wikipediaResult.status === 'fulfilled' && wikipediaResult.value) {
      result.sources.push(wikipediaResult.value);
      result.confidenceScore = Math.max(result.confidenceScore, wikipediaResult.value.confidence);
    }

    // Cache result
    cache.set(cacheKey, {
      data: result,
      timestamp: Date.now()
    });

    return result;
  } catch (error) {
    console.error('Fact-check error:', error);
    throw new Error(`Failed to fact-check claim: ${error.message}`);
  }
}

/**
 * Check claim against Google Fact Check API
 */
async function checkGoogleFactCheck(claim) {
  try {
    // Note: Requires API key - for demo, using fallback
    // In production, set API_KEY in chrome.storage.sync
    const apiKey = await new Promise(resolve => {
      chrome.storage.sync.get(['googleFactCheckApiKey'], items => {
        resolve(items.googleFactCheckApiKey || null);
      });
    });

    if (!apiKey) {
      console.log('Google Fact Check API key not configured');
      return null;
    }

    const url = new URL(FACT_CHECK_API.GOOGLE);
    url.searchParams.set('query', claim);
    url.searchParams.set('key', apiKey);

    const response = await fetch(url.toString());
    if (!response.ok) throw new Error(`API error: ${response.status}`);

    const data = await response.json();
    if (data.claims && data.claims.length > 0) {
      const topClaim = data.claims[0];
      return {
        source: 'Google Fact Check',
        rating: topClaim.claimReview?.[0]?.textualRating || 'UNKNOWN',
        reviewUrl: topClaim.claimReview?.[0]?.url,
        confidence: ratingToConfidence(topClaim.claimReview?.[0]?.textualRating)
      };
    }
    return null;
  } catch (error) {
    console.error('Google Fact Check error:', error);
    return null;
  }
}

/**
 * Check claim against Wikipedia
 */
async function checkWikipedia(claim) {
  try {
    // Extract key terms from claim
    const keywords = extractKeywords(claim);
    if (keywords.length === 0) return null;

    const url = new URL(FACT_CHECK_API.WIKIPEDIA);
    url.searchParams.set('action', 'query');
    url.searchParams.set('format', 'json');
    url.searchParams.set('srsearch', keywords.join(' '));
    url.searchParams.set('srnamespace', '0');
    url.searchParams.set('srprop', 'snippet');
    url.searchParams.set('srlimit', '5');
    url.searchParams.set('origin', '*');

    const response = await fetch(url.toString());
    if (!response.ok) throw new Error(`API error: ${response.status}`);

    const data = await response.json();
    if (data.query?.search && data.query.search.length > 0) {
      const snippet = data.query.search[0].snippet;
      const claimWords = claim.toLowerCase().split(' ');
      const snippetWords = snippet.toLowerCase().split(' ');
      const matchPercentage = calculateMatchPercentage(claimWords, snippetWords);

      return {
        source: 'Wikipedia',
        snippet: snippet.replace(/<[^>]*>/g, ''), // Remove HTML tags
        matchPercentage,
        confidence: matchPercentage
      };
    }
    return null;
  } catch (error) {
    console.error('Wikipedia API error:', error);
    return null;
  }
}

/**
 * Extract keywords from claim
 */
function extractKeywords(claim) {
  const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'is', 'are', 'was', 'were', 'be', 'been']);
  return claim
    .toLowerCase()
    .split(/\W+/)
    .filter(word => word.length > 3 && !stopWords.has(word))
    .slice(0, 3); // Return top 3 keywords
}

/**
 * Calculate match percentage between claim and source
 */
function calculateMatchPercentage(claimWords, sourceWords) {
  const matches = claimWords.filter(word => 
    sourceWords.some(src => src.includes(word))
  ).length;
  return Math.min(matches / claimWords.length, 1.0);
}

/**
 * Convert fact-check rating to confidence score
 */
function ratingToConfidence(rating) {
  const ratingMap = {
    'TRUE': 0.95,
    'MOSTLY TRUE': 0.75,
    'UNKNOWN': 0.50,
    'MOSTLY FALSE': 0.25,
    'FALSE': 0.05
  };
  return ratingMap[rating] || 0.50;
}

/**
 * Clear cache periodically
 */
setInterval(() => {
  const now = Date.now();
  for (const [key, value] of cache.entries()) {
    if (now - value.timestamp > CACHE_TTL) {
      cache.delete(key);
    }
  }
}, CACHE_TTL);
