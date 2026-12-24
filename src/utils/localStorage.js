import {
  INITIAL_CATEGORIES,
  INITIAL_KITS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_USERS,
} from '../data/initialData';

export const STORAGE_KEYS = {
  USERS: 'travelbox_users',
  SESSION: 'travelbox_session',
  CATEGORIES: 'travelbox_categories',
  PRODUCTS: 'travelbox_products',
  KITS: 'travelbox_kits',
  CARTS: 'travelbox_carts',
  WISHLISTS: 'travelbox_wishlists',
  ORDERS: 'travelbox_orders',
  NEWSLETTER: 'travelbox_newsletter',
  SETTINGS: 'travelbox_settings',
  CATALOG_VERSION: 'travelbox_catalog_version',
};

const CURRENT_CATALOG_VERSION = '2026-12-16-india-inr-156-v3';

export const DEFAULT_SETTINGS = {
  storeName: 'TravelBox',
  supportEmail: 'support@travelbox.com',
  announcement: 'Free Express Shipping on orders & custom Travel Boxes over ₹1,999',
  freeShippingThreshold: 1999,
  standardShippingFee: 99,
  customBoxDiscountPercent: 5,
  taxRatePercent: 0,
};

export function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.error(`Error reading ${key} from localStorage:`, err);
    return fallback;
  }
}

export function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.error(`Error writing ${key} to localStorage:`, err);
  }
}

export function initializeStoreData() {
  if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
    writeStorage(STORAGE_KEYS.USERS, INITIAL_USERS);
  } else {
    // Guarantee the predefined Super Admin always exists
    const users = readStorage(STORAGE_KEYS.USERS, []);
    const hasAdmin = users.some(
      (u) => u.email.toLowerCase() === 'admin@travelbox.com' && u.role === 'admin'
    );
    if (!hasAdmin) {
      const adminUser = INITIAL_USERS.find((u) => u.role === 'admin');
      writeStorage(STORAGE_KEYS.USERS, [adminUser, ...users]);
    }
  }

  if (!localStorage.getItem(STORAGE_KEYS.CATEGORIES)) {
    writeStorage(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  }
  if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
    writeStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.KITS)) {
    writeStorage(STORAGE_KEYS.KITS, INITIAL_KITS);
  }
  if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
    writeStorage(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
  }

  // Sync verified INR catalog, categories, orders, and INR shipping thresholds on version bump
  if (localStorage.getItem(STORAGE_KEYS.CATALOG_VERSION) !== CURRENT_CATALOG_VERSION) {
    writeStorage(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);

    const existingProds = readStorage(STORAGE_KEYS.PRODUCTS, []);
    const customAddedProds = Array.isArray(existingProds)
      ? existingProds.filter((p) => !INITIAL_PRODUCTS.some((seed) => seed.id === p.id) && /^prd-\d{10,}$/.test(p.id))
      : [];
    writeStorage(STORAGE_KEYS.PRODUCTS, [...customAddedProds, ...INITIAL_PRODUCTS]);

    writeStorage(STORAGE_KEYS.KITS, INITIAL_KITS);

    // Refresh demo orders in INR while preserving user-placed custom orders (updating any old unmigrated carts cleanly)
    const existingOrders = readStorage(STORAGE_KEYS.ORDERS, []);
    const seedOrderIds = new Set(INITIAL_ORDERS.map((o) => o.id));
    const userPlacedOrders = Array.isArray(existingOrders)
      ? existingOrders.filter((o) => !seedOrderIds.has(o.id))
      : [];
    writeStorage(STORAGE_KEYS.ORDERS, [...userPlacedOrders, ...INITIAL_ORDERS]);

    // Clear stale USD carts so recalculated INR prices match live catalog
    writeStorage(STORAGE_KEYS.CARTS, {});
    writeStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);

    localStorage.setItem(STORAGE_KEYS.CATALOG_VERSION, CURRENT_CATALOG_VERSION);
  }

  if (!localStorage.getItem(STORAGE_KEYS.CARTS)) {
    writeStorage(STORAGE_KEYS.CARTS, {});
  }
  if (!localStorage.getItem(STORAGE_KEYS.WISHLISTS)) {
    writeStorage(STORAGE_KEYS.WISHLISTS, {});
  }
  if (!localStorage.getItem(STORAGE_KEYS.NEWSLETTER)) {
    writeStorage(STORAGE_KEYS.NEWSLETTER, []);
  }
  if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
    writeStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  }
}

export function resetAllStoreData() {
  writeStorage(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES);
  writeStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS);
  writeStorage(STORAGE_KEYS.KITS, INITIAL_KITS);
  writeStorage(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
  writeStorage(STORAGE_KEYS.CARTS, {});
  writeStorage(STORAGE_KEYS.WISHLISTS, {});
  writeStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS);
  localStorage.setItem(STORAGE_KEYS.CATALOG_VERSION, CURRENT_CATALOG_VERSION);
}
