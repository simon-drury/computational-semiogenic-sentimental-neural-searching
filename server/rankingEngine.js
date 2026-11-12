import { PRODUCT_CONFIG } from './productConfig.js';

function computeSpecFit(product, criteria) {
  const ramFit = Math.min(product.specs.ram / Math.max(1, criteria.minRam || 1), 1.5);
  const screenFit = Math.min(product.specs.screen / Math.max(1, criteria.minScreen || 1), 1.5);
  const storageFit = Math.min(product.specs.storage / Math.max(1, criteria.minStorage || 1), 1.5);
  const priceRatio = Math.max(0, 1 - (product.price - (criteria.budget || product.price) * 0.8) / Math.max(1, (criteria.budget || product.price) * 0.9));

  return ((ramFit * 0.34) + (screenFit * 0.23) + (storageFit * 0.23) + (priceRatio * 0.20));
}

function getRankingWeights() {
  return PRODUCT_CONFIG.rankingWeights || {
    fit: 0.42,
    price: 0.18,
    review: 0.18,
    meaning: 0.12,
    sentiment: 0.10,
    volume: 0.08
  };
}

export function rankProducts(products, criteria) {
  const weights = getRankingWeights();

  return products
    .map((product) => {
      const specFit = computeSpecFit(product, criteria);
      const priceScore = Math.max(0, 100 - ((product.price / Math.max(1, criteria.budget || product.price)) * 100));
      const reviewScore = Math.max(0, product.reviewSummary?.confidence || 0.5) * 100;
      const meaningScore = Math.max(0, product.reviewSummary?.appraisalScore || 0) * 25;
      const sentimentScore = Math.max(0, (product.reviewSummary?.polarityScore || 0) + 1) * 50;
      const volumeScore = Math.min(100, (product.reviewCount || 0) * 12.5);

      const rankScore = (
        specFit * 100 * weights.fit +
        priceScore * weights.price +
        reviewScore * weights.review +
        meaningScore * weights.meaning +
        sentimentScore * weights.sentiment +
        volumeScore * weights.volume
      );

      return {
        ...product,
        rankScore: Number(rankScore.toFixed(1)),
        explanation: product.reviewSummary
          ? `${product.reviewSummary.summary} The score balances fit-to-constraints, price, review quality, meaning density, sentiment strength, and review volume.`
          : 'Review data is being evaluated as part of the semantic ranking pipeline.'
      };
    })
    .sort((a, b) => b.rankScore - a.rankScore)
    .map((product, idx) => ({ ...product, rank: idx + 1 }));
}
