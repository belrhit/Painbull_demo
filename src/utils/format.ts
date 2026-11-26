import { Product, ProductAvailability } from '../types/lpb';

/**
 * Formate un montant entier en centimes vers un affichage propre en MAD (fr-MA).
 * Ex. 4800 -> "48 MAD", 4850 -> "48,50 MAD", 125000 -> "1 250 MAD"
 */
export function formatMadFromCents(cents: number): string {
  const safeCents = Math.round(Number.isFinite(cents) ? cents : 0);
  const whole = Math.trunc(safeCents / 100);
  const remainder = Math.abs(safeCents % 100);

  const formattedWhole = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(whole);

  if (remainder === 0) {
    return `${formattedWhole} MAD`;
  }
  const paddedRemainder = String(remainder).padStart(2, '0');
  return `${formattedWhole},${paddedRemainder} MAD`;
}

export function formatShortDate(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}

export function formatLeadTime(hours: number): string {
  if (hours <= 0) return 'Disponible le jour même selon fournée';
  if (hours < 24) return `Préparation sous ${hours} h`;
  const days = Math.round(hours / 24);
  return days === 1
    ? 'Précommande 24 h à l’avance'
    : `Précommande ${hours} h (${days} jours) à l’avance`;
}

export function getAvailabilityLabel(availability: ProductAvailability): string {
  switch (availability) {
    case 'available':
      return 'Disponible';
    case 'preorder':
      return 'Précommande';
    case 'unavailable':
      return 'Indisponible';
  }
}

export function isProductConfigurable(product: Product): boolean {
  return Boolean(
    (product.optionGroups && product.optionGroups.length > 0) ||
      product.variants.length > 1
  );
}

export function getProductDisplayMinPriceCents(product: Product): number {
  const validVariants = product.variants.filter((v) => v.available);
  if (validVariants.length > 0) {
    return Math.min(...validVariants.map((v) => v.priceCents));
  }
  if (product.variants.length > 0) {
    return Math.min(...product.variants.map((v) => v.priceCents));
  }
  return product.priceCents;
}

export function hasPriceRange(product: Product): boolean {
  const validVariants = product.variants.filter((v) => v.available);
  if (validVariants.length <= 1) return false;
  const prices = new Set(validVariants.map((v) => v.priceCents));
  return prices.size > 1;
}
