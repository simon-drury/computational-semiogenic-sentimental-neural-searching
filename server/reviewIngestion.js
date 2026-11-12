export function collectReviews(product) {
  return (product.reviews || []).map((reviewText, index) => ({
    id: `${product.id}-review-${index}`,
    productId: product.id,
    source: 'marketplace-mock',
    language: 'en',
    text: reviewText,
    sourceUrl: `https://example.com/products/${product.id}/reviews/${index}`
  }));
}

export function normalizeReviewLanguage(reviewText, language) {
  if (!reviewText) return '';
  return String(reviewText).trim();
}
