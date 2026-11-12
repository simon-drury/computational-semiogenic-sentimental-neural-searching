const positiveLexicon = [
  'excellent', 'amazing', 'brilliant', 'fantastic', 'perfect', 'powerful',
  'smooth', 'fast', 'premium', 'beautiful', 'clear', 'reliable', 'strong',
  'immersive', 'comfortable', 'durable', 'responsive', 'vibrant', 'solid'
];

const negativeLexicon = [
  'poor', 'slow', 'laggy', 'cheap', 'awful', 'terrible', 'weak', 'loud',
  'hot', 'noisy', 'flimsy', 'unstable', 'disappointing', 'limited', 'dim'
];

const appraisalMarkers = {
  affect: ['love', 'enjoy', 'happy', 'frustrated', 'disappointed', 'excited'],
  judgement: ['reliable', 'professional', 'skilled', 'careless', 'incompetent', 'robust'],
  appreciation: ['beautiful', 'elegant', 'premium', 'sharp', 'clear', 'solid', 'vibrant']
};

function normalizeText(text = '') {
  return text.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
}

function countMatches(text, words) {
  return words.filter((word) => text.includes(word)).length;
}

function deriveSentiment(score) {
  if (score > 0.2) return 'positive';
  if (score < -0.2) return 'negative';
  return 'neutral';
}

export async function analyzeReview({ reviewText, productName, market, language }) {
  const text = normalizeText(reviewText || '');
  const wordCount = text.split(/\s+/).filter(Boolean).length || 1;

  const positive = countMatches(text, positiveLexicon);
  const negative = countMatches(text, negativeLexicon);
  const affect = countMatches(text, appraisalMarkers.affect);
  const judgement = countMatches(text, appraisalMarkers.judgement);
  const appreciation = countMatches(text, appraisalMarkers.appreciation);

  const polarityScore = (positive - negative) / Math.max(1, positive + negative + 1);
  const appraisalScore = (affect + judgement + appreciation) / Math.max(1, Math.min(10, wordCount / 18));
  const sentiment = deriveSentiment(polarityScore);
  const tone = sentiment === 'positive' ? 'affirmative' : sentiment === 'negative' ? 'critical' : 'balanced';
  const sflProfile = appraisalScore > 2.4 ? 'appraisal-dense' : appraisalScore > 1.5 ? 'professional' : 'baseline';
  const confidence = Math.min(0.98, 0.5 + Math.abs(polarityScore) * 0.7 + Math.min(0.2, appraisalScore / 20));

  return {
    productName: productName || 'unknown-product',
    market: market || 'global',
    language: language || 'en',
    sentiment,
    tone,
    sflProfile,
    appraisalScore: Number(appraisalScore.toFixed(2)),
    polarityScore: Number(polarityScore.toFixed(3)),
    confidence: Number(confidence.toFixed(3)),
    meaningMap: {
      affect,
      judgement,
      appreciation,
      summary: `${sentiment} review language with ${tone} evaluative framing.`
    },
    summary: `SFL review signal indicates ${sentiment} tone, ${sflProfile} appraisal density, and ${tone} evaluative framing.`
  };
}
