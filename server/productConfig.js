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
      fit: 0.42,
      price: 0.18,
      review: 0.18,
      meaning: 0.12,
      sentiment: 0.10,
      volume: 0.08
    }
  }
};

export const PRODUCT_CONFIG = PRODUCT_TYPES.laptop;

export const LAPTOP_SEARCH_CONFIG = {
  productType: 'laptop',
  markets: ['global', 'france', 'uk', 'germany'],
  languages: ['en', 'fr', 'es', 'de', 'it', 'pt']
};

export const PRODUCT_SEARCH_CONFIGS = {
  laptop: LAPTOP_SEARCH_CONFIG,
  headphones: {
    productType: 'headphones',
    markets: ['global', 'uk', 'germany'],
    languages: ['en', 'fr', 'de']
  },
  monitor: {
    productType: 'monitor',
    markets: ['global', 'uk', 'germany'],
    languages: ['en', 'fr', 'de']
  }
};
