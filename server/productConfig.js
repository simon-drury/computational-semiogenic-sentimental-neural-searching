export const PRODUCT_TYPES = {
  laptop: {
    id: 'laptop',
    label: 'Laptop',
    defaultFilters: {
      budget: 1200,
      minRam: 32,
      minScreen: 14,
      minStorage: 512,
      market: 'global',
      language: 'en'
    },
    requiredSpecs: ['ram', 'screen', 'storage'],
    rankingWeights: {
      fit: 0.34,
      price: 0.18,
      review: 0.18,
      meaning: 0.16,
      sentiment: 0.14
    }
  }
};

export const PRODUCT_CONFIG = PRODUCT_TYPES.laptop;

export const LAPTOM_SEARCH_CONFIG = {
  productType: 'laptop',
  markets: ['global', 'france', 'uk', 'germany'],
  languages: ['en', 'fr', 'es', 'de', 'it', 'pt']
};
