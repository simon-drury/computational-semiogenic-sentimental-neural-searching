import { LAPTOP_SEARCH_CONFIG } from './productConfig.js';

export const MOCK_PRODUCT_CATALOG = [
  {
    id: 'msi-creator-m16',
    brand: 'MSI',
    name: 'MSI Creator M16',
    category: 'laptop',
    price: 1499,
    specs: {
      ram: 32,
      screen: 16,
      storage: 1024,
      storageType: 'SSD'
    },
    markets: ['global', 'uk', 'germany'],
    reviews: [
      'Excellent display with sharp image quality and strong performance. The keyboard feels premium and the build quality is excellent. Battery life is reliable for a workstation, and the performance feels powerful for creative work. The screen is vibrant and the laptop is responsive in day-to-day usage.',
      'This is a fantastic machine for design work. The processing speed is excellent and the display is beautiful. I love the build quality, and the battery is strong enough for most office tasks. It feels premium and durable.'
    ]
  },
  {
    id: 'lenovo-thinkpad-p14s',
    brand: 'Lenovo',
    name: 'Lenovo ThinkPad P14s',
    category: 'laptop',
    price: 1299,
    specs: {
      ram: 32,
      screen: 14,
      storage: 512,
      storageType: 'SSD'
    },
    markets: ['france', 'global'],
    reviews: [
      'Solid productivity laptop with dependable performance. The keyboard is comfortable and professional, which makes it excellent for office work. Battery life is good and the device feels robust and reliable. It is not flashy but it does the job well for work.',
      'This laptop is good value for business users. The performance is steady and the display is clear. I appreciate the professional build, although it is quite plain. The battery life is acceptable for long work sessions.'
    ]
  },
  {
    id: 'dell-xps-14',
    brand: 'Dell',
    name: 'Dell XPS 14',
    category: 'laptop',
    price: 1399,
    specs: {
      ram: 32,
      screen: 14.5,
      storage: 1024,
      storageType: 'SSD'
    },
    markets: ['uk', 'global'],
    reviews: [
      'The display is stunning and the laptop feels premium. It is fast, smooth, and beautifully designed. The keyboard is comfortable and the build quality is excellent. Performance is strong and the overall experience feels polished and outstanding.',
      'This is a beautiful machine. The screen is sharp and the sound is clear. It feels premium but the price is high. The review language is mostly positive, praising performance and quality, even if the value is a little steep.'
    ]
  },
  {
    id: 'hp-spectre-x360-14',
    brand: 'HP',
    name: 'HP Spectre x360 14',
    category: 'laptop',
    price: 1599,
    specs: {
      ram: 32,
      screen: 14,
      storage: 1024,
      storageType: 'SSD'
    },
    markets: ['global', 'germany'],
    reviews: [
      'Beautiful design and very good performance. The screen is sharp and the touch experience is excellent. It feels premium and responsive. Battery is okay, though not the strongest. Overall a polished machine.'
    ]
  }
];

export function normalizeProduct(rawProduct, criteria = {}) {
  const normalized = {
    id: rawProduct.id,
    brand: rawProduct.brand,
    name: rawProduct.name,
    category: rawProduct.category || 'laptop',
    price: Number(rawProduct.price || 0),
    specs: {
      ram: Number(rawProduct.specs?.ram || 0),
      screen: Number(rawProduct.specs?.screen || 0),
      storage: Number(rawProduct.specs?.storage || 0),
      storageType: rawProduct.specs?.storageType || 'SSD'
    },
    markets: rawProduct.markets || [criteria.market || 'global'],
    reviews: rawProduct.reviews || [],
    score: 0,
    rank: 0
  };

  return normalized;
}

export async function fetchCandidateProducts(criteria) {
  const productType = criteria.productType || LAPTOP_SEARCH_CONFIG.productType;
  const market = criteria.market || 'global';

  return MOCK_PRODUCT_CATALOG
    .filter((product) => product.category === productType)
    .filter((product) => product.specs.ram >= Number(criteria.minRam || 0))
    .filter((product) => product.specs.screen >= Number(criteria.minScreen || 0))
    .filter((product) => product.specs.storage >= Number(criteria.minStorage || 0))
    .filter((product) => product.price <= Number(criteria.budget || 99999))
    .filter((product) => product.markets.includes(market) || market === 'global')
    .map((product) => normalizeProduct(product, criteria));
}
