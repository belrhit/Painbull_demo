import {
  CartItem,
  ConfigurableTimeSlot,
  FulfillmentDemoSettings,
  FulfillmentMode,
  Product,
  ProductVariant,
  TimeSlotId,
} from '../types/lpb';

export const FULFILLMENT_MODE_LABELS: Record<FulfillmentMode, { label: string; detail: string }> = {
  retrait_boutique: {
    label: 'Retrait en boutique (Rabat)',
    detail: '10 Avenue Amir Moulay Abdellah, Rabat 10000',
  },
  livraison_rabat: {
    label: 'Livraison à Rabat',
    detail: 'Remise soignée sur zone desservie et créneau convenu',
  },
};

export const TIME_SLOT_LABELS: Record<TimeSlotId, { label: string; range: string }> = {
  matin: { label: 'Matin', range: '09h00 – 11h30' },
  midi: { label: 'Midi', range: '12h00 – 14h30' },
  apres_midi: { label: 'Après-midi', range: '15h00 – 18h00' },
  soir: { label: 'Fin de journée', range: '18h00 – 20h00' },
};

export interface ResolvedCartLine {
  item: CartItem;
  product: Product;
  variant: ProductVariant;
  unitPriceCents: number;
  lineTotalCents: number;
  isLineOrderable: boolean;
  unavailableMessage?: string;
}

export interface CompatibleDateOption {
  isoDate: string;
  label: string;
  dayOfWeek: number;
  blocked: boolean;
  blockedReason?: string;
}

export interface CartCompatibilityResult {
  isCompatible: boolean;
  lines: ResolvedCartLine[];
  totalCents: number;
  /** Modes communs aux produits ET activés dans les paramètres de démo */
  commonModes: FulfillmentMode[];
  /** Créneaux communs par mode (indépendants des horaires d'ouverture boutique) */
  slotsByMode: Record<FulfillmentMode, ConfigurableTimeSlot[]>;
  commonSlots: TimeSlotId[];
  availableDates: CompatibleDateOption[];
  selectableDates: CompatibleDateOption[];
  requiredLeadHours: number;
  issues: string[];
  conflictingProductIds: string[];
}

export function resolveCartLines(cart: CartItem[], products: Product[]): ResolvedCartLine[] {
  const productMap = new Map(products.map((p) => [p.id, p]));
  const lines: ResolvedCartLine[] = [];

  for (const item of cart) {
    const product = productMap.get(item.productId);
    if (!product) continue;
    const variant =
      product.variants.find((v) => v.id === item.variantId) || product.variants[0];
    if (!variant) continue;

    let isLineOrderable = true;
    let unavailableMessage: string | undefined;

    if (!product.published || product.availability === 'unavailable') {
      isLineOrderable = false;
      unavailableMessage = 'Ce produit est actuellement indisponible à la commande.';
    } else if (!variant.available) {
      isLineOrderable = false;
      unavailableMessage =
        variant.unavailableReason || 'La variante sélectionnée n’est plus disponible.';
    }

    lines.push({
      item,
      product,
      variant,
      unitPriceCents: variant.priceCents,
      lineTotalCents: variant.priceCents * item.quantity,
      isLineOrderable,
      unavailableMessage,
    });
  }

  return lines;
}

function formatFrenchCalendarDate(date: Date): string {
  const formatted = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function toIsoDateOnly(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function evaluateCartCompatibility(
  cart: CartItem[],
  products: Product[],
  fulfillmentSettings?: FulfillmentDemoSettings,
  referenceDate: Date = new Date()
): CartCompatibilityResult {
  const lines = resolveCartLines(cart, products);
  const totalCents = lines.reduce((sum, line) => sum + line.lineTotalCents, 0);

  const emptySlots: Record<FulfillmentMode, ConfigurableTimeSlot[]> = {
    retrait_boutique: [],
    livraison_rabat: [],
  };

  if (lines.length === 0) {
    return {
      isCompatible: false,
      lines: [],
      totalCents: 0,
      commonModes: [],
      slotsByMode: emptySlots,
      commonSlots: [],
      availableDates: [],
      selectableDates: [],
      requiredLeadHours: 0,
      issues: [],
      conflictingProductIds: [],
    };
  }

  const issues: string[] = [];
  const conflictingProductIds = new Set<string>();

  // 1. Disponibilité produit et variante
  for (const line of lines) {
    if (!line.isLineOrderable) {
      issues.push(
        `« ${line.product.title} » (${line.variant.label}) : ${line.unavailableMessage}`
      );
      conflictingProductIds.add(line.product.id);
    }
  }

  // 2. Modes autorisés par les produits ET activés dans les paramètres démo
  const enabledModes: FulfillmentMode[] = [];
  if (!fulfillmentSettings || fulfillmentSettings.pickupEnabled) {
    enabledModes.push('retrait_boutique');
  }
  if (!fulfillmentSettings || fulfillmentSettings.deliveryEnabled) {
    enabledModes.push('livraison_rabat');
  }

  const productCommonModes = (['retrait_boutique', 'livraison_rabat'] as FulfillmentMode[]).filter(
    (mode) => lines.every((line) => line.product.fulfillment.modes.includes(mode))
  );

  // Vérifier pour chaque mode actif si des créneaux paramétrés existent en commun avec les produits
  const defaultSlotList: ConfigurableTimeSlot[] = (
    ['matin', 'midi', 'apres_midi', 'soir'] as TimeSlotId[]
  ).map((id) => ({
    id,
    label: TIME_SLOT_LABELS[id].label,
    range: TIME_SLOT_LABELS[id].range,
    enabled: true,
  }));

  const slotsByMode: Record<FulfillmentMode, ConfigurableTimeSlot[]> = {
    retrait_boutique: [],
    livraison_rabat: [],
  };

  const pickupSourceSlots = fulfillmentSettings?.pickupSlots ?? defaultSlotList;
  const deliverySourceSlots = fulfillmentSettings?.deliverySlots ?? defaultSlotList;

  const productCommonSlotIds = (['matin', 'midi', 'apres_midi', 'soir'] as TimeSlotId[]).filter(
    (slotId) => lines.every((line) => line.product.fulfillment.allowedSlots.includes(slotId))
  );

  if (enabledModes.includes('retrait_boutique') && productCommonModes.includes('retrait_boutique')) {
    slotsByMode.retrait_boutique = pickupSourceSlots.filter(
      (s) => s.enabled && productCommonSlotIds.includes(s.id)
    );
  }

  if (enabledModes.includes('livraison_rabat') && productCommonModes.includes('livraison_rabat')) {
    const hasEnabledZone =
      !fulfillmentSettings || fulfillmentSettings.deliveryZones.some((z) => z.enabled);
    if (hasEnabledZone) {
      slotsByMode.livraison_rabat = deliverySourceSlots.filter(
        (s) => s.enabled && productCommonSlotIds.includes(s.id)
      );
    }
  }

  const commonModes = enabledModes.filter(
    (mode) => productCommonModes.includes(mode) && slotsByMode[mode].length > 0
  );

  const commonSlots = Array.from(
    new Set([
      ...slotsByMode.retrait_boutique.map((s) => s.id),
      ...slotsByMode.livraison_rabat.map((s) => s.id),
    ])
  );

  if (enabledModes.length === 0) {
    issues.push(
      'Aucun mode de réception (retrait ou livraison) n’est actuellement activé dans les paramètres de démonstration.'
    );
  } else if (productCommonModes.length === 0) {
    const modeDetails = lines
      .map(
        (l) =>
          `« ${l.product.title} » (${l.product.fulfillment.modes
            .map((m) => FULFILLMENT_MODE_LABELS[m].label)
            .join(', ')})`
      )
      .join(' ; ');
    issues.push(
      `Aucun mode de réception commun n’existe pour cet assortiment : ${modeDetails}.`
    );
    lines.forEach((l) => conflictingProductIds.add(l.product.id));
  } else if (!productCommonModes.some((m) => enabledModes.includes(m))) {
    issues.push(
      'Le seul mode de réception compatible avec vos produits est actuellement désactivé dans les paramètres de démonstration.'
    );
    lines.forEach((l) => conflictingProductIds.add(l.product.id));
  } else if (productCommonSlotIds.length === 0) {
    const morningOnly = lines.filter(
      (l) =>
        l.product.fulfillment.allowedSlots.length === 1 &&
        l.product.fulfillment.allowedSlots[0] === 'matin'
    );
    const afternoonOnly = lines.filter(
      (l) => !l.product.fulfillment.allowedSlots.includes('matin')
    );

    if (morningOnly.length > 0 && afternoonOnly.length > 0) {
      const mNames = morningOnly.map((l) => `« ${l.product.title} »`).join(', ');
      const aNames = afternoonOnly.map((l) => `« ${l.product.title} »`).join(', ');
      issues.push(
        `Créneaux incompatibles : ${mNames} se remet uniquement sur le créneau du matin, tandis que ${aNames} est préparé pour un créneau d’après-midi ou de fin de journée.`
      );
      morningOnly.forEach((l) => conflictingProductIds.add(l.product.id));
      afternoonOnly.forEach((l) => conflictingProductIds.add(l.product.id));
    } else {
      issues.push(
        'Aucun créneau commun ne permet de remettre l’ensemble de ces créations lors d’une même commande.'
      );
      lines.forEach((l) => conflictingProductIds.add(l.product.id));
    }
  } else if (commonModes.length === 0) {
    issues.push(
      'Aucun créneau configuré (ou aucune zone de livraison active) ne correspond aux produits de votre panier dans les paramètres de démonstration.'
    );
    lines.forEach((l) => conflictingProductIds.add(l.product.id));
  }

  // 3. Jours compatibles et dates bloquées dans les paramètres démo
  const commonDays = [0, 1, 2, 3, 4, 5, 6].filter((day) =>
    lines.every((line) => line.product.fulfillment.allowedDays.includes(day))
  );

  const requiredLeadHours = Math.max(
    ...lines.map((l) => l.product.fulfillment.preparationLeadHours)
  );
  const minLeadDays = Math.ceil(requiredLeadHours / 24);
  const blockedSet = new Set(fulfillmentSettings?.blockedDates ?? []);

  const availableDates: CompatibleDateOption[] = [];
  if (commonDays.length > 0) {
    const startOffset = Math.max(minLeadDays, 0);
    for (let offset = startOffset; offset <= startOffset + 21 && availableDates.length < 12; offset++) {
      const candidate = new Date(referenceDate);
      candidate.setHours(12, 0, 0, 0);
      candidate.setDate(candidate.getDate() + offset);
      const dayOfWeek = candidate.getDay();
      if (commonDays.includes(dayOfWeek)) {
        const iso = toIsoDateOnly(candidate);
        const isBlocked = blockedSet.has(iso);
        availableDates.push({
          isoDate: iso,
          label: formatFrenchCalendarDate(candidate),
          dayOfWeek,
          blocked: isBlocked,
          blockedReason: isBlocked
            ? 'Date fermée dans les paramètres de démonstration'
            : undefined,
        });
      }
    }
  }

  const selectableDates = availableDates.filter((d) => !d.blocked);

  if (selectableDates.length === 0) {
    issues.push(
      'Aucune date disponible ne permet de préparer l’ensemble de ces produits sur les prochaines semaines.'
    );
    lines.forEach((l) => conflictingProductIds.add(l.product.id));
  }

  return {
    isCompatible:
      issues.length === 0 &&
      commonModes.length > 0 &&
      commonSlots.length > 0 &&
      selectableDates.length > 0,
    lines,
    totalCents,
    commonModes,
    slotsByMode,
    commonSlots,
    availableDates,
    selectableDates,
    requiredLeadHours,
    issues,
    conflictingProductIds: Array.from(conflictingProductIds),
  };
}

export function summarizeFulfillmentWindow(product: Product): string {
  const slots = product.fulfillment.allowedSlots
    .map((s) => TIME_SLOT_LABELS[s].label.toLowerCase())
    .join(', ');
  const modes = product.fulfillment.modes
    .map((m) => (m === 'retrait_boutique' ? 'Retrait boutique' : 'Livraison Rabat'))
    .join(' · ');
  return `${modes} (${slots})`;
}
