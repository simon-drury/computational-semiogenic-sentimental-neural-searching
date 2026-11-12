import { LAPTOP_SEARCH_CONFIG } from './productConfig.js';

const BD_BASE = 'https://api.brightdata.com/datasets/v3';
const DATASET_PRODUCTS = 'gd_l7q7dkf244hwjntr0';
const DATASET_REVIEWS = 'gd_le8e811kzy4ggddlq';
const DISCOVER_LIMIT = Number(process.env.BRIGHTDATA_DISCOVER_LIMIT || 15);
const MAX_REVIEW_PRODUCTS = Number(process.env.BRIGHTDATA_MAX_REVIEW_PRODUCTS || 5);
const REVIEWS_PER_PRODUCT = Number(process.env.BRIGHTDATA_REVIEWS_PER_PRODUCT || 20);
const SNAPSHOT_TIMEOUT_MS = Number(process.env.BRIGHTDATA_SNAPSHOT_TIMEOUT_MS || 85000);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function bdRequest(path, { method = 'GET', body } = {}) {
  const apiKey = process.env.BRIGHTDATA_API_KEY;
  if (!apiKey) throw new Error('BRIGHTDATA_API_KEY is not set on the server');
  const response = await fetch(`${BD_BASE}${path}`, {
    method,
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
    signal: AbortSignal.timeout(70000)
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`Bright Data ${response.status} on ${method} ${path.split('?')[0]}: ${text.slice(0, 300)}`);
  }
  return { status: response.status, text };
}

function parseRecords(text) {
  const trimmed = text.trim();
  if (!trimmed) return [];
  try {
    const parsed = JSON.parse(trimmed);
    return Array.isArray(parsed) ? parsed : [parsed];
  } catch {
    return trimmed.split('\n').filter(Boolean).map((line) => JSON.parse(line));
  }
}

async function waitForSnapshot(snapshotId) {
  const deadline = Date.now() + SNAPSHOT_TIMEOUT_MS;
  while (Date.now() < deadline) {
    const progress = await bdRequest(`/progress/${snapshotId}`);
    const { status } = JSON.parse(progress.text);
    if (status === 'failed') throw new Error(`Bright Data snapshot ${snapshotId} failed`);
    if (status === 'ready') {
      const snapshot = await bdRequest(`/snapshot/${snapshotId}?format=json`);
      if (snapshot.status === 200) return parseRecords(snapshot.text);
    }
    await sleep(3000);
  }
  throw new Error(`Bright Data snapshot ${snapshotId} not ready after ${SNAPSHOT_TIMEOUT_MS} ms`);
}

async function discoverProducts(keyword) {
  const { text } = await bdRequest(
    `/trigger?dataset_id=${DATASET_PRODUCTS}&type=discover_new&discover_by=keyword&include_errors=true`,
    { method: 'POST', body: { input: [{ keyword }], limit_per_input: DISCOVER_LIMIT } }
  );
  const { snapshot_id: snapshotId } = JSON.parse(text);
  if (!snapshotId) throw new Error(`Bright Data trigger returned no snapshot_id: ${text.slice(0, 300)}`);
  return waitForSnapshot(snapshotId);
}

async function fetchReviewTexts(asin) {
  const result = await bdRequest(`/scrape?dataset_id=${DATASET_REVIEWS}&format=json&include_errors=true`, {
    method: 'POST',
    body: [{ url: `https://www.amazon.com/dp/${asin}` }]
  });
  const records = result.status === 202
    ? await waitForSnapshot(JSON.parse(result.text).snapshot_id)
    : parseRecords(result.text);
  return records
    .map((record) => String(record.review_text || record.review || record.text || record.body || '').trim())
    .filter((text) => text.length >= 20)
    .slice(0, REVIEWS_PER_PRODUCT);
}

export function parseSpecs(text) {
  const ramMatch = text.match(/(\d{1,3})\s*GB\s*(?:of\s*)?(?:DDR\d?\w*|LPDDR\d\w*|RAM|memory|unified)/i)
    || text.match(/(?:RAM|memory)[:\s]*(\d{1,3})\s*GB/i);
  const storageMatch = text.match(/(\d+(?:\.\d+)?)\s*(TB|GB)\s*(?:PCIe\s*)?(?:NVMe\s*)?(?:M\.2\s*)?(SSD|eMMC|HDD)/i);
  const screenMatch = text.match(/(\d{2}(?:\.\d{1,2})?)\s*(?:-\s*)?(?:inch(?:es)?|in\b|"|\u201d|\u2033)/i);
  return {
    ram: ramMatch ? Number(ramMatch[1]) : 0,
    screen: screenMatch ? Number(screenMatch[1]) : 0,
    storage: storageMatch ? Number(storageMatch[1]) * (storageMatch[2].toUpperCase() === 'TB' ? 1024 : 1) : 0,
    storageType: storageMatch ? storageMatch[3].toUpperCase() : 'SSD'
  };
}

function toProduct(record, criteria) {
  const text = [record.title, record.description, Array.isArray(record.features) ? record.features.join(' ') : record.features]
    .filter(Boolean)
    .join(' ');
  return {
    id: record.asin,
    brand: record.brand || '',
    name: record.title,
    category: criteria.productType || 'laptop',
    price: Number(record.final_price ?? record.initial_price ?? 0),
    currency: record.currency || 'USD',
    url: record.url,
    specs: parseSpecs(text),
    markets: ['global'],
    reviews: []
  };
}

export function normalizeProduct(rawProduct, criteria = {}) {
  return {
    id: rawProduct.id,
    brand: rawProduct.brand,
    name: rawProduct.name,
    category: rawProduct.category || 'laptop',
    price: Number(rawProduct.price || 0),
    currency: rawProduct.currency,
    url: rawProduct.url,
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
}

export async function fetchCandidateProducts(criteria) {
  const productType = criteria.productType || LAPTOP_SEARCH_CONFIG.productType;
  const keyword = `${productType} ${criteria.minRam || 0}GB RAM ${criteria.minScreen || 0} inch ${criteria.minStorage || 0}GB SSD`;

  const records = await discoverProducts(keyword);
  const usable = records.filter((record) => record && record.asin && record.title);
  const products = usable.map((record) => toProduct(record, criteria));

  const matched = products
    .filter((product) => product.price > 0)
    .filter((product) => product.specs.ram >= Number(criteria.minRam || 0))
    .filter((product) => product.specs.screen >= Number(criteria.minScreen || 0))
    .filter((product) => product.specs.storage >= Number(criteria.minStorage || 0))
    .filter((product) => product.price <= Number(criteria.budget || 99999));

  console.log(`[bright-data] keyword="${keyword}" records=${records.length} usable=${usable.length} matched=${matched.length}`);

  const top = matched.slice(0, MAX_REVIEW_PRODUCTS);
  await Promise.all(top.map(async (product) => {
    try {
      product.reviews = await fetchReviewTexts(product.id);
    } catch (error) {
      console.error(`[bright-data] reviews failed for ${product.id}: ${error.message}`);
      product.reviews = [];
    }
  }));

  return top
    .filter((product) => product.reviews.length > 0)
    .map((product) => normalizeProduct(product, criteria));
}
