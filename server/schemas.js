export const searchRequestSchema = {
  type: 'object',
  required: ['productType', 'budget', 'minRam', 'minScreen', 'minStorage', 'market', 'language'],
  properties: {
    productType: { type: 'string', enum: ['laptop'] },
    budget: { type: 'number' },
    minRam: { type: 'number' },
    minScreen: { type: 'number' },
    minStorage: { type: 'number' },
    market: { type: 'string' },
    language: { type: 'string' }
  },
  additionalProperties: true
};

export const productSchema = {
  type: 'object',
  required: ['id', 'brand', 'name', 'category', 'price', 'specs', 'markets', 'reviewCount', 'sentiment', 'appraisalScore', 'meaningState', 'rankScore', 'explanation', 'rank'],
  properties: {
    id: { type: 'string' },
    brand: { type: 'string' },
    name: { type: 'string' },
    category: { type: 'string' },
    price: { type: 'number' },
    specs: { type: 'object' },
    markets: { type: 'array', items: { type: 'string' } },
    reviewCount: { type: 'number' },
    sentiment: { type: 'string' },
    appraisalScore: { type: 'number' },
    meaningState: { type: 'object' },
    rankScore: { type: 'number' },
    explanation: { type: 'string' },
    rank: { type: 'number' }
  },
  additionalProperties: true
};

export const reviewAnalysisSchema = {
  type: 'object',
  required: ['productName', 'market', 'language', 'sentiment', 'tone', 'sflProfile', 'appraisalScore', 'polarityScore', 'confidence', 'meaningMap', 'summary'],
  properties: {
    productName: { type: 'string' },
    market: { type: 'string' },
    language: { type: 'string' },
    sentiment: { type: 'string' },
    tone: { type: 'string' },
    sflProfile: { type: 'string' },
    appraisalScore: { type: 'number' },
    polarityScore: { type: 'number' },
    confidence: { type: 'number' },
    meaningMap: { type: 'object' },
    summary: { type: 'string' }
  },
  additionalProperties: true
};

export const rankingResultSchema = {
  type: 'object',
  required: ['criteria', 'results'],
  properties: {
    criteria: { type: 'object' },
    results: { type: 'array', items: productSchema }
  },
  additionalProperties: true
};

export const meaningStateSchema = {
  type: 'object',
  required: ['ideational', 'interpersonal', 'textual', 'vector'],
  properties: {
    ideational: { type: 'number' },
    interpersonal: { type: 'number' },
    textual: { type: 'number' },
    vector: { type: 'array', items: { type: 'number' }, minItems: 9, maxItems: 9 }
  },
  additionalProperties: true
};

export function validateAgainstSchema(value, schema) {
  const validate = (node, definition) => {
    if (!node || typeof node !== 'object' || !definition) return true;
    if (definition.type === 'array') {
      if (!Array.isArray(node)) return false;
      return node.every((item) => validate(item, definition.items));
    }
    if (definition.type === 'object') {
      if (Array.isArray(node) || typeof node !== 'object') return false;
      for (const key of definition.required || []) {
        if (!(key in node)) return false;
      }
      for (const [key, rules] of Object.entries(definition.properties || {})) {
        if (key in node && !validate(node[key], rules)) return false;
      }
      return true;
    }
    if (definition.type === 'number') return typeof node === 'number' && Number.isFinite(node);
    if (definition.type === 'string') return typeof node === 'string';
    return true;
  };

  return validate(value, schema);
}
