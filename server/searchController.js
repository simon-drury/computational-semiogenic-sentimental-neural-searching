import { fetchCandidateProducts } from './marketplaceAdapter.js';
import { collectReviews } from './reviewIngestion.js';
import { analyzeReview } from './sflAnalysisService.js';
import { rankProducts } from './rankingEngine.js';
import { searchRequestSchema, validateAgainstSchema } from './schemas.js';

export async function handleSearchRequest(req) {
  const requestBody = req.body || {};
  const criteria = {
    productType: requestBody.productType || 'laptop',
    budget: Number(requestBody.budget || 1200),
    minRam: Number(requestBody.minRam || 32),
    minScreen: Number(requestBody.minScreen || 14),
    minStorage: Number(requestBody.minStorage || 512),
    market: requestBody.market || 'global',
    language: requestBody.language || 'en'
  };

  if (!validateAgainstSchema(criteria, searchRequestSchema)) {
    throw new Error('Invalid search request schema');
  }

  const candidates = await fetchCandidateProducts(criteria);

  const enriched = await Promise.all(candidates.map(async (product) => {
    const reviews = collectReviews(product);
    const reviewAnalyses = await Promise.all(reviews.map((review) => analyzeReview({
      reviewText: review.text,
      productName: product.name,
      market: criteria.market,
      language: criteria.language
    })));

    const avgAppraisal = reviewAnalyses.reduce((sum, item) => sum + Number(item.appraisalScore || 0), 0) / Math.max(1, reviewAnalyses.length);
    const avgPolarity = reviewAnalyses.reduce((sum, item) => sum + Number(item.polarityScore || 0), 0) / Math.max(1, reviewAnalyses.length);
    const strongest = [...reviewAnalyses].sort((a, b) => (b.confidence || 0) - (a.confidence || 0))[0] || reviewAnalyses[0];
    const vector = strongest?.meaningState?.vector || [0, 0, 0, 0, 0, 0, 0, 0, 0];

    return {
      ...product,
      reviewCount: reviewAnalyses.length,
      reviewSummary: {
        ...strongest,
        appraisalScore: Number(avgAppraisal.toFixed(2)),
        polarityScore: Number(avgPolarity.toFixed(3)),
        confidence: Number((strongest?.confidence || 0.5).toFixed(3)),
        summary: strongest?.summary || 'Review language is being evaluated for semantic strength.',
        meaningState: {
          ideational: strongest?.meaningState?.ideational || { field: 0, tenor: 0, mode: 0 },
          interpersonal: strongest?.meaningState?.interpersonal || { field: 0, tenor: 0, mode: 0 },
          textual: strongest?.meaningState?.textual || { field: 0, tenor: 0, mode: 0 },
          vector
        }
      }
    };
  }));

  const ranked = rankProducts(enriched, criteria);

  return {
    criteria,
    results: ranked.map((product) => ({
      id: product.id,
      brand: product.brand,
      name: product.name,
      category: product.category,
      price: product.price,
      specs: product.specs,
      markets: product.markets,
      reviewCount: product.reviewCount,
      sentiment: product.reviewSummary?.sentiment || 'neutral',
      appraisalScore: product.reviewSummary?.appraisalScore || 0,
      meaningState: {
        ideational: product.reviewSummary?.meaningState?.ideational || { field: 0, tenor: 0, mode: 0 },
        interpersonal: product.reviewSummary?.meaningState?.interpersonal || { field: 0, tenor: 0, mode: 0 },
        textual: product.reviewSummary?.meaningState?.textual || { field: 0, tenor: 0, mode: 0 },
        vector: product.reviewSummary?.meaningState?.vector || [0, 0, 0, 0, 0, 0, 0, 0, 0]
      },
      rankScore: product.rankScore,
      explanation: product.explanation,
      rank: product.rank,
      sflProfile: product.reviewSummary?.sflProfile || 'baseline'
    }))
  };
}
