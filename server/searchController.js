import { fetchCandidateProducts } from './marketplaceAdapter.js';
import { collectReviews } from './reviewIngestion.js';
import { analyzeReview } from './sflAnalysisService.js';
import { rankProducts } from './rankingEngine.js';

export async function handleSearchRequest(req) {
  const criteria = {
    productType: req.body.productType || 'laptop',
    budget: Number(req.body.budget || 1200),
    minRam: Number(req.body.minRam || 32),
    minScreen: Number(req.body.minScreen || 14),
    minStorage: Number(req.body.minStorage || 512),
    market: req.body.market || 'global',
    language: req.body.language || 'en'
  };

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
    const strongest = reviewAnalyses.sort((a, b) => (b.confidence || 0) - (a.confidence || 0))[0] || reviewAnalyses[0];

    return {
      ...product,
      reviewCount: reviewAnalyses.length,
      reviewSummary: {
        ...strongest,
        appraisalScore: Number(avgAppraisal.toFixed(2)),
        polarityScore: Number(avgPolarity.toFixed(3)),
        confidence: Number((strongest?.confidence || 0.5).toFixed(3)),
        summary: strongest?.summary || 'Review language is being evaluated for semantic strength.'
      }
    };
  }));

  return {
    criteria,
    results: rankProducts(enriched, criteria).map((product) => ({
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
        ideational: product.reviewSummary?.meaningMap?.judgement || 0,
        interpersonal: product.reviewSummary?.meaningMap?.affect || 0,
        textual: product.reviewSummary?.meaningMap?.appreciation || 0,
        vector: [
          product.reviewSummary?.meaningMap?.judgement || 0,
          product.reviewSummary?.meaningMap?.affect || 0,
          product.reviewSummary?.meaningMap?.appreciation || 0,
          product.reviewSummary?.polarityScore || 0,
          product.reviewSummary?.confidence || 0,
          0,
          0,
          0,
          0
        ]
      },
      rankScore: product.rankScore,
      explanation: product.explanation,
      rank: product.rank,
      sflProfile: product.reviewSummary?.sflProfile || 'baseline'
    }))
  };
}
