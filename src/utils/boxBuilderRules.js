export const DESTINATIONS = [
  {
    id: 'Beach',
    label: 'Beach & Coast',
    subtitle: 'Sun protection, dry pouches & quick-dry gear',
    emoji: '🏖️',
  },
  {
    id: 'Mountains',
    label: 'Mountains & Alpine',
    subtitle: 'Trail hydration, first-aid & compact lighting',
    emoji: '🏔️',
  },
  {
    id: 'City',
    label: 'City Break',
    subtitle: 'Anti-theft carry, tech organizers & smart layers',
    emoji: '🏙️',
  },
  {
    id: 'International',
    label: 'International',
    subtitle: 'Universal power, RFID passport care & flight comfort',
    emoji: '✈️',
  },
  {
    id: 'Adventure',
    label: 'Adventure & Backcountry',
    subtitle: 'Rugged weatherproof packs, filters & survival basics',
    emoji: '🧭',
  },
];

export const DURATIONS = [
  { id: '1-2 days', label: '1–2 Days', subtitle: 'Light weekend or overnight' },
  { id: '3-5 days', label: '3–5 Days', subtitle: 'Short getaway or conference' },
  { id: '6-10 days', label: '6–10 Days', subtitle: 'Full vacation or multi-stop tour' },
  { id: 'More than 10 days', label: 'More than 10 Days', subtitle: 'Extended expedition or sabbatical' },
];

export const TRAVEL_TYPES = [
  { id: 'Solo', label: 'Solo Traveler', subtitle: 'Agile, lightweight & security-focused' },
  { id: 'Couple', label: 'Couple', subtitle: 'Shared adapters & dual comfort sets' },
  { id: 'Family', label: 'Family', subtitle: 'Extra storage, trackers & health kits' },
  { id: 'Business', label: 'Business', subtitle: 'Wrinkle-free attire & workstation power' },
];

/**
 * Rule-based Travel Box recommendation engine.
 * Scores products against destination, duration, and travel type,
 * ensures category diversity, and adjusts default quantities sensibly.
 */
export function generateTravelBoxRecommendations(products, { destination, duration, travelType }) {
  if (!products || products.length === 0) return [];

  const inStockProducts = products.filter((p) => p.stock > 0);

  // Explicit rule boosts by profile
  const ruleBoostIds = new Set();
  if (destination === 'Beach') {
    ['prd-03', 'prd-12', 'prd-14', 'prd-27', 'prd-26'].forEach((id) => ruleBoostIds.add(id));
  }
  if (destination === 'Mountains') {
    ['prd-04', 'prd-19', 'prd-21', 'prd-22', 'prd-31'].forEach((id) => ruleBoostIds.add(id));
  }
  if (destination === 'City') {
    ['prd-05', 'prd-06', 'prd-16', 'prd-24', 'prd-25'].forEach((id) => ruleBoostIds.add(id));
  }
  if (destination === 'International') {
    ['prd-01', 'prd-11', 'prd-15', 'prd-16', 'prd-29', 'prd-30'].forEach((id) => ruleBoostIds.add(id));
  }
  if (destination === 'Adventure') {
    ['prd-01', 'prd-04', 'prd-17', 'prd-19', 'prd-21', 'prd-22'].forEach((id) => ruleBoostIds.add(id));
  }

  if (duration === '1-2 days') {
    ['prd-03', 'prd-05', 'prd-26'].forEach((id) => ruleBoostIds.add(id));
  } else if (duration === '3-5 days') {
    ['prd-01', 'prd-06', 'prd-25'].forEach((id) => ruleBoostIds.add(id));
  } else if (duration === '6-10 days') {
    ['prd-02', 'prd-06', 'prd-13', 'prd-17', 'prd-25'].forEach((id) => ruleBoostIds.add(id));
  } else if (duration === 'More than 10 days') {
    ['prd-02', 'prd-06', 'prd-10', 'prd-13', 'prd-17', 'prd-28'].forEach((id) => ruleBoostIds.add(id));
  }

  if (travelType === 'Solo') {
    ['prd-01', 'prd-05', 'prd-24'].forEach((id) => ruleBoostIds.add(id));
  } else if (travelType === 'Couple') {
    ['prd-18', 'prd-25', 'prd-29'].forEach((id) => ruleBoostIds.add(id));
  } else if (travelType === 'Family') {
    ['prd-06', 'prd-15', 'prd-21', 'prd-32'].forEach((id) => ruleBoostIds.add(id));
  } else if (travelType === 'Business') {
    ['prd-07', 'prd-08', 'prd-16', 'prd-20'].forEach((id) => ruleBoostIds.add(id));
  }

  const scored = inStockProducts.map((product) => {
    let score = 0;
    const tags = product.tags || [];
    if (tags.includes(destination)) score += 4;
    if (tags.includes(duration)) score += 3;
    if (tags.includes(travelType)) score += 3;
    if (ruleBoostIds.has(product.id)) score += 5;
    if (product.featured) score += 1;
    score += (product.rating || 4.5) * 0.2;

    return { product, score };
  });

  scored.sort((a, b) => b.score - a.score);

  // Pick top 6-7 diverse items (limit 2 per category so box feels balanced)
  const selected = [];
  const catCounts = {};
  const targetCount = duration === '1-2 days' ? 5 : duration === '3-5 days' ? 6 : 7;

  for (const entry of scored) {
    if (selected.length >= targetCount) break;
    const cat = entry.product.category;
    if ((catCounts[cat] || 0) >= 2) continue;
    catCounts[cat] = (catCounts[cat] || 0) + 1;

    // Sensible default quantity based on travelType & item type
    let qty = 1;
    if (travelType === 'Family' && ['prd-06', 'prd-12', 'prd-29', 'prd-30'].includes(entry.product.id)) {
      qty = 2;
    } else if (travelType === 'Couple' && ['prd-12', 'prd-29', 'prd-30'].includes(entry.product.id)) {
      qty = 2;
    }
    qty = Math.min(qty, entry.product.stock);

    selected.push({
      product: entry.product,
      quantity: qty,
      reason: buildReason(entry.product, { destination, duration, travelType }),
    });
  }

  return selected;
}

function buildReason(product, { destination, duration, travelType }) {
  if (product.tags?.includes(destination)) {
    return `Recommended for ${destination.toLowerCase()} trips`;
  }
  if (product.tags?.includes(travelType)) {
    return `Tailored for ${travelType.toLowerCase()} travelers`;
  }
  if (product.tags?.includes(duration)) {
    return `Sized for ${duration} itineraries`;
  }
  return `Top-rated ${product.category.toLowerCase()} essential`;
}
