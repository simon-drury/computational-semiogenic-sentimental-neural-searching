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

const engagementMarkers = ['love', 'recommend', 'enjoy', 'appreciate', 'excited', 'happy', 'disappointed'];
const graduationMarkers = ['very', 'really', 'extremely', 'quite', 'more', 'most', 'strongly'];
const transitivityMarkers = ['works', 'runs', 'feels', 'lasts', 'loads', 'handles', 'connects', 'stays', 'drives'];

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

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function buildMeaningStateVector({ positive, negative, affect, judgement, appreciation, engagement, graduation, transitivity }) {
  const ideationalField = clamp((positive + affect + judgement) / 6, 0, 1);
  const ideationalTenor = clamp((judgement + appreciation + graduation) / 6, 0, 1);
  const ideationalMode = clamp((transitivity + positive + affect) / 6, 0, 1);

  const interpersonalField = clamp((affect + engagement) / 4, 0, 1);
  const interpersonalTenor = clamp((judgement + transitivity) / 4, 0, 1);
  const interpersonalMode = clamp((engagement + graduation) / 4, 0, 1);

  const textualField = clamp((appreciation + graduation) / 4, 0, 1);
  const textualTenor = clamp((appreciation + positive + negative) / 6, 0, 1);
  const textualMode = clamp((transitivity + positive + judgement) / 6, 0, 1);

  return [
    Number(ideationalField.toFixed(4)),
    Number(ideationalTenor.toFixed(4)),
    Number(ideationalMode.toFixed(4)),
    Number(interpersonalField.toFixed(4)),
    Number(interpersonalTenor.toFixed(4)),
    Number(interpersonalMode.toFixed(4)),
    Number(textualField.toFixed(4)),
    Number(textualTenor.toFixed(4)),
    Number(textualMode.toFixed(4))
  ];
}

export async function analyzeReview({ reviewText, productName, market, language }) {
  const text = normalizeText(reviewText || '');
  const wordCount = text.split(/\s+/).filter(Boolean).length || 1;

  const positive = countMatches(text, positiveLexicon);
  const negative = countMatches(text, negativeLexicon);
  const affect = countMatches(text, appraisalMarkers.affect);
  const judgement = countMatches(text, appraisalMarkers.judgement);
  const appreciation = countMatches(text, appraisalMarkers.appreciation);
  const engagement = countMatches(text, engagementMarkers);
  const graduation = countMatches(text, graduationMarkers);
  const transitivity = countMatches(text, transitivityMarkers);

  const polarityScore = (positive - negative) / Math.max(1, positive + negative + 1);
  const appraisalScore = (affect + judgement + appreciation) / Math.max(1, Math.min(10, wordCount / 18));
  const sentiment = deriveSentiment(polarityScore);
  const tone = sentiment === 'positive' ? 'affirmative' : sentiment === 'negative' ? 'critical' : 'balanced';
  const sflProfile = appraisalScore > 2.4 ? 'appraisal-dense' : appraisalScore > 1.5 ? 'professional' : 'baseline';
  const confidence = Math.min(0.98, 0.5 + Math.abs(polarityScore) * 0.7 + Math.min(0.2, appraisalScore / 20));
  const vector = buildMeaningStateVector({ positive, negative, affect, judgement, appreciation, engagement, graduation, transitivity });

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
      engagement,
      graduation,
      transitivity,
      summary: `${sentiment} review language with ${tone} evaluative framing.`
    },
    meaningState: {
      ideational: {
        field: vector[0],
        tenor: vector[1],
        mode: vector[2]
      },
      interpersonal: {
        field: vector[3],
        tenor: vector[4],
        mode: vector[5]
      },
      textual: {
        field: vector[6],
        tenor: vector[7],
        mode: vector[8]
      },
      vector
    },
    summary: `SFL review signal indicates ${sentiment} tone, ${sflProfile} appraisal density, and ${tone} evaluative framing.`
  };
}
