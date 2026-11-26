export type HomepageSectionType =
  | 'hero'
  | 'universes'
  | 'collections'
  | 'selectedCreations'
  | 'maisonSelection'
  | 'notreMaison'
  | 'customCreations'
  | 'boutiqueContact';

export interface HomepageSectionConfig {
  id: HomepageSectionType;
  label: string;
  visible: boolean;
  order: number;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body?: string;
  ctaLabel?: string;
  ctaTo?: string;
  secondaryCtaLabel?: string;
  secondaryCtaTo?: string;
  imageUrl?: string;
  imageAlt?: string;
  isOfficialPhoto?: boolean;
  featuredProductId?: string;
}

export type CmsPageId =
  | 'accueil'
  | 'notre-maison'
  | 'creations-sur-mesure'
  | 'boutique-contact'
  | 'faq';

export interface CmsSectionBlock {
  id: string;
  templateKey: string;
  label: string;
  lockedOrder?: boolean;
  visible: boolean;
  order: number;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  body?: string;
  ctaLabel?: string;
  ctaTo?: string;
  secondaryCtaLabel?: string;
  secondaryCtaTo?: string;
  imageUrl?: string;
  imageAlt?: string;
  isOfficialPhoto?: boolean;
  featuredProductId?: string;
}

export interface CmsPageSnapshot {
  pageTitle: string;
  sections: CmsSectionBlock[];
  updatedAt: string;
}

export interface CmsRevision {
  id: string;
  createdAt: string;
  summary: string;
  snapshot: CmsPageSnapshot;
}

export interface CmsPageRecord {
  id: CmsPageId;
  label: string;
  route: string;
  description: string;
  published: CmsPageSnapshot;
  draft: CmsPageSnapshot;
  hasUnpublishedChanges: boolean;
  revisions: CmsRevision[];
}

export interface MediaAsset {
  id: string;
  title: string;
  url: string;
  alt: string;
  visibility: 'public' | 'private';
  source: 'official' | 'pack' | 'upload';
  sizeBytes?: number;
  createdAt: string;
}

export interface PastryUniverse {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  isOfficialPhoto: boolean;
  collectionSlug: string;
}

export interface PastryCollection {
  id: string;
  slug: string;
  name: string;
  shortTitle: string;
  editorialLead: string;
  description: string;
  imageUrl: string;
  imageAlt: string;
  isOfficialPhoto: boolean;
  accentNote: string;
  published: boolean;
  sortOrder: number;
}

export type FulfillmentMode = 'retrait_boutique' | 'livraison_rabat';

export type TimeSlotId = 'matin' | 'midi' | 'apres_midi' | 'soir';

export type ProductAvailability = 'available' | 'preorder' | 'unavailable';

export interface ProductImage {
  url: string;
  alt: string;
  isOfficialPhoto: boolean;
}

export interface ProductOptionGroup {
  id: 'taille' | 'parfum' | 'format';
  label: string;
  values: string[];
}

export interface ProductVariant {
  id: string;
  label: string;
  options: Record<string, string>;
  /** Prix stocké en centimes entiers (ex. 4800 = 48 MAD) */
  priceCents: number;
  available: boolean;
  unavailableReason?: string;
  servings?: string;
}

export interface ProductFulfillmentRules {
  modes: FulfillmentMode[];
  /** Jours autorisés (0 = Dimanche ... 6 = Samedi). */
  allowedDays: number[];
  allowedSlots: TimeSlotId[];
  preparationLeadHours: number;
}

export interface Product {
  id: string;
  slug: string;
  title: string;
  categoryId: string;
  universeId: string;
  shortDescription: string;
  description: string;
  images: ProductImage[];
  /** Prix de référence (le plus bas parmi les variantes autorisées, en centimes entiers) */
  priceCents: number;
  optionGroups?: ProductOptionGroup[];
  variants: ProductVariant[];
  availability: ProductAvailability;
  preparationLeadHours: number;
  preparationNote: string;
  fulfillment: ProductFulfillmentRules;
  ingredients?: string;
  allergens?: string[];
  conservation?: string;
  tastingNotes: string[];
  photoCreditNote: string;
  published: boolean;
  sortOrder: number;
  featuredOnHome: boolean;
  isMaisonSelection?: boolean;
}

export interface CartItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface FaqItem {
  id: string;
  category:
    | 'Commandes & Retrait'
    | 'Livraison'
    | 'Créations & Conservation'
    | 'Sur mesure'
    | 'Boutique Rabat';
  question: string;
  answer: string;
  featuredOnHome: boolean;
  requiresDelivery?: boolean;
  requiresPickup?: boolean;
}

export interface ReassuranceItem {
  id: string;
  title: string;
  description: string;
}

export interface ConfigurableTimeSlot {
  id: TimeSlotId;
  label: string;
  range: string;
  enabled: boolean;
}

export interface DeliveryZone {
  id: string;
  name: string;
  feeCents: number;
  enabled: boolean;
  note?: string;
}

export interface FulfillmentDemoSettings {
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  pickupFeeCents: number;
  /** Créneaux de retrait paramétrés indépendamment des horaires d'ouverture boutique */
  pickupSlots: ConfigurableTimeSlot[];
  /** Créneaux de livraison paramétrés indépendamment des horaires d'ouverture boutique */
  deliverySlots: ConfigurableTimeSlot[];
  deliveryZones: DeliveryZone[];
  /** Dates ISO YYYY-MM-DD explicitement bloquées en démo */
  blockedDates: string[];
  /** Remise démonstration facultative (code -> pourcentage entier) */
  promoCodes: { code: string; label: string; percentOff: number; enabled: boolean }[];
}

export type CustomRequestStatus =
  | 'Nouvelle demande'
  | 'En étude'
  | 'Échange en cours'
  | 'Clôturée';

export interface CustomRequestHistoryEntry {
  id: string;
  timestamp: string;
  note: string;
}

export interface CustomOrderRequest {
  id: string;
  createdAt: string;
  fullName: string;
  phone: string;
  email?: string;
  eventType: string;
  eventDate: string;
  guests: string;
  notes: string;
  referenceImageName?: string;
  referenceImagePreview?: string;
  status: CustomRequestStatus;
  internalNotes?: string;
  history: CustomRequestHistoryEntry[];
  isSampleData?: boolean;
}

export interface ContactMessage {
  id: string;
  createdAt: string;
  fullName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  isSampleData?: boolean;
}

export interface DemoOrderLineSnapshot {
  productId: string;
  productTitle: string;
  variantId: string;
  variantLabel: string;
  quantity: number;
  unitPriceCents: number;
  lineTotalCents: number;
  imageUrl?: string;
}

/** 1. Statut de commande (cycle commercial) */
export type OrderLifecycleStatus = 'nouvelle' | 'confirmee' | 'cloturee' | 'annulee';

/** 2. Statut de préparation / livraison (logistique atelier & remise) */
export type OrderFulfillmentStatus =
  | 'a_preparer'
  | 'en_preparation'
  | 'prete'
  | 'remise_ou_livree';

/** 3. Statut de paiement (strictement séparé — paiement à la réception uniquement) */
export type OrderPaymentStatus =
  | 'en_attente_reception'
  | 'payee_a_la_reception'
  | 'non_applicable';

export interface DemoOrderRecord {
  id: string;
  createdAt: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  fulfillmentMode: FulfillmentMode;
  deliveryZoneName?: string;
  deliveryAddress?: string;
  deliveryNote?: string;
  pickupDate: string;
  pickupDateIso: string;
  pickupSlot: string;
  items: DemoOrderLineSnapshot[];
  subtotalCents: number;
  discountCents: number;
  discountLabel?: string;
  feeCents: number;
  totalCents: number;
  itemCount: number;
  paymentMethod: 'Paiement à la réception uniquement';
  cgvAccepted: boolean;
  /** Statuts strictement dissociés */
  orderStatus: OrderLifecycleStatus;
  fulfillmentStatus: OrderFulfillmentStatus;
  paymentStatus: OrderPaymentStatus;
  internalNotes?: string;
  isSampleData?: boolean;
}

export interface DemoSettings {
  brandName: string;
  foundedYear: string;
  city: string;
  announcementBar: {
    enabled: boolean;
    message: string;
    linkLabel: string;
    linkTo: string;
  };
  boutique: {
    title: string;
    addressLine1: string;
    addressLine2: string;
    neighborhood: string;
    hoursPrimary: string;
    hoursValidationNote: string;
    hoursSecondary: string;
    phone: string;
    email: string;
    /** Numéro WhatsApp officiel — vide par défaut (bouton masqué tant que non configuré) */
    whatsappNumber: string;
    pickupNote: string;
  };
  fulfillment: FulfillmentDemoSettings;
  reassurance: ReassuranceItem[];
}

export interface LpbStoreState {
  version: number;
  schemaId: 'lpb-demo:v1';
  updatedAt: string;
  settings: DemoSettings;
  sections: HomepageSectionConfig[];
  cmsPages: Record<CmsPageId, CmsPageRecord>;
  mediaLibrary: MediaAsset[];
  universes: PastryUniverse[];
  collections: PastryCollection[];
  products: Product[];
  faq: FaqItem[];
  cart: CartItem[];
  customRequests: CustomOrderRequest[];
  contactMessages: ContactMessage[];
  demoOrders: DemoOrderRecord[];
}
