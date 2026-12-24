/**
 * Shared TravelBox INR Price & Order Calculation Utility
 * All prices are stored and computed in numeric Indian Rupees (INR).
 */

export function sanitizePrice(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num);
}

export function sanitizeQuantity(qty, maxStock = 99) {
  const parsed = Math.floor(Number(qty));
  if (!Number.isFinite(parsed) || parsed < 1) return 1;
  const max = Number.isFinite(Number(maxStock)) && Number(maxStock) > 0 ? Math.floor(Number(maxStock)) : 99;
  return Math.min(parsed, max);
}

export function formatPrice(amount) {
  const safe = Number.isFinite(Number(amount)) ? Math.max(0, Number(amount)) : 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function calculateDiscountPercent(price, originalPrice) {
  const sell = sanitizePrice(price);
  const mrp = sanitizePrice(originalPrice);
  if (sell <= 0 || mrp <= sell) return 0;
  return Math.round(((mrp - sell) / mrp) * 100);
}

export function getProductPricing(product) {
  const sellingPrice = sanitizePrice(product?.sellingPrice ?? product?.price);
  const rawMrp = sanitizePrice(product?.mrp ?? product?.originalPrice);
  const mrp = rawMrp > sellingPrice ? rawMrp : sellingPrice;
  const hasDiscount = mrp > sellingPrice && sellingPrice > 0;
  const discountPercent = hasDiscount ? calculateDiscountPercent(sellingPrice, mrp) : 0;
  return {
    sellingPrice,
    mrp,
    hasDiscount,
    discountPercent,
  };
}

export function calculateLineTotal(unitPrice, quantity) {
  const cleanPrice = sanitizePrice(unitPrice);
  const cleanQty = Number.isFinite(Number(quantity)) ? Math.max(0, Math.floor(Number(quantity))) : 0;
  return Math.round(cleanPrice * cleanQty);
}

export function calculateCustomBoxTotals(boxItems = [], discountPercent = 0) {
  const rawSubtotal = (boxItems || []).reduce((sum, entry) => {
    const unitPrice = sanitizePrice(entry?.product?.price ?? entry?.price);
    const qty = Math.max(0, Math.floor(Number(entry?.quantity) || 0));
    return sum + unitPrice * qty;
  }, 0);

  const safeRate = Math.min(80, Math.max(0, Number(discountPercent) || 0));
  const appliesDiscount = (boxItems || []).length >= 3 && safeRate > 0;
  const discountAmount = appliesDiscount ? Math.round(rawSubtotal * (safeRate / 100)) : 0;
  const total = Math.max(0, rawSubtotal - discountAmount);

  return {
    rawSubtotal,
    discountRate: appliesDiscount ? safeRate : 0,
    discountAmount,
    total,
  };
}

export function calculateOrderTotals(cartItems = [], settings = {}, discountAmount = 0) {
  const items = Array.isArray(cartItems) ? cartItems : [];
  const subtotal = items.reduce(
    (sum, item) => sum + calculateLineTotal(item?.price, item?.quantity),
    0
  );

  const validDiscount = Math.min(subtotal, sanitizePrice(discountAmount));
  const discountedSubtotal = Math.max(0, subtotal - validDiscount);

  const rawThreshold = Number(settings?.freeShippingThreshold);
  const freeShippingThreshold =
    Number.isFinite(rawThreshold) && rawThreshold >= 0 ? rawThreshold : 1999;

  const rawFee = Number(settings?.standardShippingFee);
  const standardShippingFee =
    Number.isFinite(rawFee) && rawFee >= 0 ? Math.round(rawFee) : 99;

  const shippingFee =
    items.length === 0 || discountedSubtotal === 0 || discountedSubtotal >= freeShippingThreshold
      ? 0
      : standardShippingFee;

  const rawTaxRate = Number(settings?.taxRatePercent);
  const taxRatePercent = Number.isFinite(rawTaxRate) && rawTaxRate > 0 ? Math.min(50, rawTaxRate) : 0;
  const taxAmount = taxRatePercent > 0 ? Math.round(discountedSubtotal * (taxRatePercent / 100)) : 0;

  const total = Math.max(0, Math.round(discountedSubtotal + shippingFee + taxAmount));
  const freeShippingRemaining = Math.max(0, Math.round(freeShippingThreshold - discountedSubtotal));
  const freeShippingProgress =
    freeShippingThreshold > 0
      ? Math.min(100, Math.round((discountedSubtotal / freeShippingThreshold) * 100))
      : 100;

  return {
    subtotal,
    discount: validDiscount,
    discountedSubtotal,
    shippingFee,
    taxAmount,
    total,
    freeShippingThreshold,
    standardShippingFee,
    freeShippingRemaining,
    freeShippingProgress,
  };
}
