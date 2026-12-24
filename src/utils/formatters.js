import { formatPrice, calculateDiscountPercent } from './pricing';

export { formatPrice, calculateDiscountPercent };

export function formatCurrency(amount) {
  return formatPrice(amount);
}

export function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getOrderStatusBadge(status) {
  switch (status) {
    case 'Delivered':
      return 'bg-success-subtle text-success border border-success-subtle';
    case 'Shipped':
      return 'bg-info-subtle text-info-emphasis border border-info-subtle';
    case 'Confirmed':
      return 'bg-primary-subtle text-primary border border-primary-subtle';
    case 'Cancelled':
      return 'bg-danger-subtle text-danger border border-danger-subtle';
    case 'Pending':
    default:
      return 'bg-warning-subtle text-warning-emphasis border border-warning-subtle';
  }
}

export const FALLBACK_PRODUCT_IMG =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='450' viewBox='0 0 600 450'%3E%3Crect width='600' height='450' fill='%23f8f7f3'/%3E%3Crect x='220' y='135' width='160' height='140' rx='18' fill='%23073F46' opacity='0.14'/%3E%3Cpath d='M265 135v-16a20 20 0 0 1 20-20h30a20 20 0 0 1 20 20v16' fill='none' stroke='%23073F46' stroke-width='10' stroke-linecap='round'/%3E%3Crect x='250' y='160' width='100' height='90' rx='10' fill='none' stroke='%23073F46' stroke-width='8'/%3E%3Ctext x='300' y='325' text-anchor='middle' font-family='sans-serif' font-size='20' font-weight='600' fill='%23073F46'%3ETravelBox Gear%3C/text%3E%3C/svg%3E";

export function handleImgError(e) {
  if (e.currentTarget.dataset.fallbackApplied) return;
  e.currentTarget.dataset.fallbackApplied = 'true';
  e.currentTarget.src = FALLBACK_PRODUCT_IMG;
}
