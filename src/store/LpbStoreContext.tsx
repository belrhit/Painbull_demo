import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CmsPageId,
  CmsSectionBlock,
  ContactMessage,
  CustomOrderRequest,
  CustomRequestStatus,
  DemoOrderLineSnapshot,
  DemoOrderRecord,
  DemoSettings,
  FaqItem,
  FulfillmentMode,
  HomepageSectionConfig,
  HomepageSectionType,
  LpbStoreState,
  MediaAsset,
  OrderFulfillmentStatus,
  OrderLifecycleStatus,
  OrderPaymentStatus,
  Product,
  ProductAvailability,
} from '../types/lpb';
import {
  createCleanDemoState,
  INITIAL_LPB_STATE,
  LEGACY_STORAGE_KEY,
  STORAGE_KEY,
  STORE_VERSION,
} from '../data/initialData';
import {
  createInitialCmsPages,
  createSampleDemoData,
  INITIAL_MEDIA_LIBRARY,
} from '../data/cmsAndMediaData';
import { evaluateCartCompatibility } from '../utils/fulfillment';
import {
  getMediaUsageReferences,
  validateImportedDemoState,
} from '../utils/storageAndMedia';

interface AddToCartResult {
  ok: boolean;
  reason?: string;
}

export interface SubmitGuestOrderPayload {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  fulfillmentMode: FulfillmentMode;
  deliveryZoneId?: string;
  deliveryAddress?: string;
  deliveryNote?: string;
  pickupDate: string;
  pickupDateIso: string;
  pickupSlot: string;
  promoCode?: string;
  cgvAccepted: boolean;
}

export interface SubmitGuestOrderResult {
  ok: boolean;
  order?: DemoOrderRecord;
  error?: string;
}

export interface MediaDeleteResult {
  ok: boolean;
  reason?: string;
  usages?: string[];
}

export interface ImportStateResult {
  ok: boolean;
  error?: string;
}

interface LpbStoreContextValue {
  state: LpbStoreState;
  isHydrated: boolean;
  storageError: string | null;
  dismissStorageError: () => void;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  activeProductModalId: string | null;
  openProductModal: (productId: string) => void;
  closeProductModal: () => void;
  cartCount: number;
  cartSubtotalCents: number;
  addToCart: (productId: string, variantId?: string, quantity?: number) => AddToCartResult;
  updateCartQuantity: (productId: string, variantId: string, quantity: number) => void;
  removeFromCart: (productId: string, variantId: string) => void;
  clearCart: () => void;
  submitDemoOrder: (payload: SubmitGuestOrderPayload) => SubmitGuestOrderResult;
  updateOrderStatuses: (
    orderId: string,
    patch: Partial<{
      orderStatus: OrderLifecycleStatus;
      fulfillmentStatus: OrderFulfillmentStatus;
      paymentStatus: OrderPaymentStatus;
      internalNotes: string;
    }>
  ) => void;
  submitCustomRequest: (
    payload: Omit<CustomOrderRequest, 'id' | 'createdAt' | 'status' | 'history'>
  ) => CustomOrderRequest;
  updateCustomRequest: (
    requestId: string,
    patch: { status?: CustomRequestStatus; internalNotes?: string; historyNote?: string }
  ) => void;
  submitContactMessage: (
    payload: Omit<ContactMessage, 'id' | 'createdAt'>
  ) => ContactMessage;
  updateSettings: (updater: (prev: DemoSettings) => DemoSettings) => void;
  // Homepage / CMS actions
  toggleSectionVisibility: (sectionId: HomepageSectionType) => void;
  moveSectionOrder: (sectionId: HomepageSectionType, direction: 'up' | 'down') => void;
  updateSectionContent: (
    sectionId: HomepageSectionType,
    patch: Partial<Pick<HomepageSectionConfig, 'eyebrow' | 'title' | 'subtitle' | 'ctaLabel'>>
  ) => void;
  updateCmsDraftSection: (
    pageId: CmsPageId,
    sectionId: string,
    patch: Partial<CmsSectionBlock>
  ) => void;
  reorderCmsDraftSections: (pageId: CmsPageId, orderedIds: string[]) => void;
  saveCmsDraft: (pageId: CmsPageId) => void;
  publishCmsPage: (pageId: CmsPageId, summary?: string) => void;
  discardCmsDraft: (pageId: CmsPageId) => void;
  restoreCmsRevisionToDraft: (pageId: CmsPageId, revisionId: string) => void;
  saveFaqItem: (item: FaqItem) => void;
  deleteFaqItem: (id: string) => void;
  // Products CRUD
  saveProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  toggleProductPublished: (productId: string) => void;
  updateProductAvailability: (productId: string, availability: ProductAvailability) => void;
  // Media Library CRUD
  addMediaAsset: (asset: Omit<MediaAsset, 'id' | 'createdAt'>) => MediaAsset;
  updateMediaAsset: (
    id: string,
    patch: Partial<Pick<MediaAsset, 'title' | 'alt' | 'visibility'>>
  ) => void;
  deleteMediaAsset: (id: string) => MediaDeleteResult;
  // Lookups & Demo Data Management
  getProductById: (id: string) => Product | undefined;
  getProductBySlug: (slug: string) => Product | undefined;
  getOrderById: (id: string) => DemoOrderRecord | undefined;
  loadSampleDemoData: () => void;
  prepareClientPresentationState: () => void;
  exportDemoStateJson: () => string;
  importDemoStateJson: (rawJson: string) => ImportStateResult;
  resetDemoStore: () => void;
}

const LpbStoreContext = createContext<LpbStoreContextValue | null>(null);

function generateDemoRef(prefix: 'DEMO-LPB' | 'DEMO-CRM' | 'DEMO-MSG'): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `${prefix}-${yy}${mm}${dd}-${rand}`;
}

function normalizeOrder(order: Partial<DemoOrderRecord>): DemoOrderRecord {
  return {
    ...(order as DemoOrderRecord),
    orderStatus: order.orderStatus ?? 'nouvelle',
    fulfillmentStatus: order.fulfillmentStatus ?? 'a_preparer',
    paymentStatus: order.paymentStatus ?? 'en_attente_reception',
    paymentMethod: 'Paiement à la réception uniquement',
  };
}

function normalizeCustomRequest(req: Partial<CustomOrderRequest>): CustomOrderRequest {
  return {
    ...(req as CustomOrderRequest),
    status: req.status ?? 'Nouvelle demande',
    internalNotes: req.internalNotes ?? '',
    history:
      Array.isArray(req.history) && req.history.length > 0
        ? req.history
        : [
            {
              id: `hist-${req.id || Date.now()}`,
              timestamp: req.createdAt || new Date().toISOString(),
              note: 'Demande sur mesure enregistrée.',
            },
          ],
  };
}

function toHomepageSections(blocks: CmsSectionBlock[]): HomepageSectionConfig[] {
  return blocks
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((block) => ({
      id: block.id as HomepageSectionType,
      label: block.label,
      visible: block.visible,
      order: block.order,
      eyebrow: block.eyebrow,
      title: block.title,
      subtitle: block.subtitle,
      body: block.body,
      ctaLabel: block.ctaLabel,
      ctaTo: block.ctaTo,
      secondaryCtaLabel: block.secondaryCtaLabel,
      secondaryCtaTo: block.secondaryCtaTo,
      imageUrl: block.imageUrl,
      imageAlt: block.imageAlt,
      isOfficialPhoto: block.isOfficialPhoto,
      featuredProductId: block.featuredProductId,
    }));
}

function hydrateParsedState(parsed: Partial<LpbStoreState>): LpbStoreState {
  const baseline = INITIAL_LPB_STATE;
  const sections =
    Array.isArray(parsed.sections) && parsed.sections.length > 0
      ? parsed.sections
      : baseline.sections;

  const defaultCms = createInitialCmsPages(sections);
  const mergedCms = parsed.cmsPages
    ? {
        accueil: parsed.cmsPages.accueil ?? defaultCms.accueil,
        'notre-maison': parsed.cmsPages['notre-maison'] ?? defaultCms['notre-maison'],
        'creations-sur-mesure':
          parsed.cmsPages['creations-sur-mesure'] ?? defaultCms['creations-sur-mesure'],
        'boutique-contact':
          parsed.cmsPages['boutique-contact'] ?? defaultCms['boutique-contact'],
        faq: parsed.cmsPages.faq ?? defaultCms.faq,
      }
    : defaultCms;

  return {
    ...baseline,
    ...parsed,
    version: STORE_VERSION,
    schemaId: 'lpb-demo:v1',
    settings: {
      ...baseline.settings,
      ...(parsed.settings ?? {}),
      announcementBar: {
        ...baseline.settings.announcementBar,
        ...(parsed.settings?.announcementBar ?? {}),
      },
      boutique: {
        ...baseline.settings.boutique,
        ...(parsed.settings?.boutique ?? {}),
      },
      fulfillment: {
        ...baseline.settings.fulfillment,
        ...(parsed.settings?.fulfillment ?? {}),
      },
    },
    sections: toHomepageSections(mergedCms.accueil.published.sections),
    cmsPages: mergedCms,
    mediaLibrary:
      Array.isArray(parsed.mediaLibrary) && parsed.mediaLibrary.length > 0
        ? parsed.mediaLibrary
        : INITIAL_MEDIA_LIBRARY,
    products:
      Array.isArray(parsed.products) && parsed.products.length > 0
        ? parsed.products
        : baseline.products,
    collections:
      Array.isArray(parsed.collections) && parsed.collections.length > 0
        ? parsed.collections
        : baseline.collections,
    universes:
      Array.isArray(parsed.universes) && parsed.universes.length > 0
        ? parsed.universes
        : baseline.universes,
    faq: Array.isArray(parsed.faq) && parsed.faq.length > 0 ? parsed.faq : baseline.faq,
    cart: Array.isArray(parsed.cart) ? parsed.cart : [],
    demoOrders: Array.isArray(parsed.demoOrders)
      ? parsed.demoOrders.map(normalizeOrder)
      : baseline.demoOrders,
    customRequests: Array.isArray(parsed.customRequests)
      ? parsed.customRequests.map(normalizeCustomRequest)
      : baseline.customRequests,
    contactMessages: Array.isArray(parsed.contactMessages)
      ? parsed.contactMessages
      : baseline.contactMessages,
  };
}

function loadPersistedState(): { state: LpbStoreState; readError: string | null } {
  if (typeof window === 'undefined') {
    return { state: INITIAL_LPB_STATE, readError: null };
  }
  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ||
      window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return { state: INITIAL_LPB_STATE, readError: null };
    const parsed = JSON.parse(raw) as Partial<LpbStoreState>;
    if (!parsed || typeof parsed !== 'object') {
      return {
        state: INITIAL_LPB_STATE,
        readError:
          'Les données locales existantes étaient illisibles et ont été remplacées par l’état initial.',
      };
    }
    return { state: hydrateParsedState(parsed), readError: null };
  } catch {
    return {
      state: INITIAL_LPB_STATE,
      readError:
        'Impossible de lire le stockage local du navigateur (JSON corrompu ou bloqué). L’état initial a été chargé.',
    };
  }
}

export const LpbStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadPersistedState(), []);
  const [state, setState] = useState<LpbStoreState>(initial.state);
  const [storageError, setStorageError] = useState<string | null>(initial.readError);
  const [isHydrated, setIsHydrated] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [activeProductModalId, setActiveProductModalId] = useState<string | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const skipNextWriteRef = useRef(false);

  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // Persistance localStorage versionnée (lpb-demo:v1) avec gestion explicite du quota
  useEffect(() => {
    if (!isHydrated) return;
    if (skipNextWriteRef.current) {
      skipNextWriteRef.current = false;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      setStorageError(null);
    } catch (err) {
      const isQuota =
        err instanceof DOMException &&
        (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
      setStorageError(
        isQuota
          ? 'Stockage local du navigateur saturé (quota localStorage atteint). Supprimez des médias importés ou réinitialisez la démo pour libérer de l’espace.'
          : 'Impossible d’enregistrer les modifications dans le stockage local du navigateur.'
      );
    }
  }, [state, isHydrated]);

  // Synchronisation automatique entre plusieurs onglets du même navigateur
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY || !event.newValue) return;
      try {
        const parsed = JSON.parse(event.newValue) as Partial<LpbStoreState>;
        skipNextWriteRef.current = true;
        setState(hydrateParsedState(parsed));
      } catch {
        // Ignorer un message corrompu provenant d'un autre onglet
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const dismissStorageError = useCallback(() => setStorageError(null), []);

  const openProductModal = useCallback((productId: string) => {
    if (typeof document !== 'undefined' && document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }
    setSearchOpen(false);
    setActiveProductModalId(productId);
  }, []);

  const closeProductModal = useCallback(() => {
    setActiveProductModalId(null);
    const el = previousFocusRef.current;
    if (el && typeof el.focus === 'function') {
      window.requestAnimationFrame(() => {
        el.focus();
      });
    }
    previousFocusRef.current = null;
  }, []);

  const getProductById = useCallback(
    (id: string) => state.products.find((p) => p.id === id),
    [state.products]
  );

  const getProductBySlug = useCallback(
    (slug: string) => state.products.find((p) => p.slug === slug),
    [state.products]
  );

  const getOrderById = useCallback(
    (id: string) => state.demoOrders.find((o) => o.id === id),
    [state.demoOrders]
  );

  const addToCart = useCallback(
    (productId: string, variantId?: string, quantity = 1): AddToCartResult => {
      const product = state.products.find((p) => p.id === productId);
      if (!product || !product.published) {
        return { ok: false, reason: 'Ce produit est introuvable ou non publié.' };
      }
      if (product.availability === 'unavailable') {
        return { ok: false, reason: 'Ce produit est actuellement indisponible.' };
      }

      const targetVariant =
        (variantId ? product.variants.find((v) => v.id === variantId) : undefined) ||
        product.variants.find((v) => v.available);

      if (!targetVariant) {
        return { ok: false, reason: 'Aucune variante valide sélectionnée.' };
      }
      if (!targetVariant.available) {
        return {
          ok: false,
          reason:
            targetVariant.unavailableReason || 'La variante sélectionnée est indisponible.',
        };
      }

      const safeQty = Math.max(1, Math.min(99, Math.floor(quantity)));

      setState((prev) => {
        const existingIndex = prev.cart.findIndex(
          (item) => item.productId === productId && item.variantId === targetVariant.id
        );
        const nextCart = [...prev.cart];
        if (existingIndex >= 0) {
          nextCart[existingIndex] = {
            ...nextCart[existingIndex],
            quantity: Math.min(99, nextCart[existingIndex].quantity + safeQty),
          };
        } else {
          nextCart.push({
            productId,
            variantId: targetVariant.id,
            quantity: safeQty,
          });
        }
        return { ...prev, updatedAt: new Date().toISOString(), cart: nextCart };
      });

      return { ok: true };
    },
    [state.products]
  );

  const updateCartQuantity = useCallback(
    (productId: string, variantId: string, quantity: number) => {
      setState((prev) => {
        const nextCart =
          quantity <= 0
            ? prev.cart.filter(
                (i) => !(i.productId === productId && i.variantId === variantId)
              )
            : prev.cart.map((i) =>
                i.productId === productId && i.variantId === variantId
                  ? { ...i, quantity: Math.min(99, Math.floor(quantity)) }
                  : i
              );
        return { ...prev, updatedAt: new Date().toISOString(), cart: nextCart };
      });
    },
    []
  );

  const removeFromCart = useCallback((productId: string, variantId: string) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      cart: prev.cart.filter(
        (i) => !(i.productId === productId && i.variantId === variantId)
      ),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      cart: [],
    }));
  }, []);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const cartSubtotalCents = useMemo(() => {
    return state.cart.reduce((sum, item) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) return sum;
      const variant =
        product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      const unitCents = variant ? variant.priceCents : product.priceCents;
      return sum + unitCents * item.quantity;
    }, 0);
  }, [state.cart, state.products]);

  const submitDemoOrder = useCallback(
    (payload: SubmitGuestOrderPayload): SubmitGuestOrderResult => {
      if (!payload.cgvAccepted) {
        return {
          ok: false,
          error: 'Veuillez accepter les conditions générales de vente avant de confirmer.',
        };
      }

      const fulfillmentSettings = state.settings.fulfillment;
      const compatibility = evaluateCartCompatibility(
        state.cart,
        state.products,
        fulfillmentSettings
      );

      if (!compatibility.isCompatible) {
        return {
          ok: false,
          error:
            compatibility.issues[0] ||
            'Les produits de votre panier ne partagent pas de disponibilité compatible.',
        };
      }

      if (!compatibility.commonModes.includes(payload.fulfillmentMode)) {
        return {
          ok: false,
          error: 'Le mode de réception choisi n’est pas disponible pour ce panier.',
        };
      }

      const chosenDate = compatibility.selectableDates.find(
        (d) => d.isoDate === payload.pickupDateIso
      );
      if (!chosenDate) {
        return {
          ok: false,
          error: 'La date sélectionnée n’est plus disponible pour cette commande.',
        };
      }

      let feeCents = fulfillmentSettings.pickupFeeCents;
      let deliveryZoneName: string | undefined;

      if (payload.fulfillmentMode === 'livraison_rabat') {
        const zone = fulfillmentSettings.deliveryZones.find(
          (z) => z.id === payload.deliveryZoneId
        );
        if (!zone || !zone.enabled) {
          return {
            ok: false,
            error: 'La zone de livraison sélectionnée n’est pas desservie.',
          };
        }
        if (!payload.deliveryAddress?.trim()) {
          return {
            ok: false,
            error: 'Veuillez renseigner une adresse de livraison complète à Rabat.',
          };
        }
        feeCents = zone.feeCents;
        deliveryZoneName = zone.name;
      }

      const subtotalCents = compatibility.totalCents;
      let discountCents = 0;
      let discountLabel: string | undefined;

      if (payload.promoCode?.trim()) {
        const normalizedCode = payload.promoCode.trim().toUpperCase();
        const promo = fulfillmentSettings.promoCodes.find(
          (p) => p.enabled && p.code.toUpperCase() === normalizedCode
        );
        if (promo) {
          discountCents = Math.round((subtotalCents * promo.percentOff) / 100);
          discountLabel = `${promo.label} (${promo.code})`;
        }
      }

      const totalCents = Math.max(0, subtotalCents - discountCents + feeCents);

      const items: DemoOrderLineSnapshot[] = compatibility.lines.map((line) => ({
        productId: line.product.id,
        productTitle: line.product.title,
        variantId: line.variant.id,
        variantLabel: line.variant.label,
        quantity: line.item.quantity,
        unitPriceCents: line.unitPriceCents,
        lineTotalCents: line.lineTotalCents,
        imageUrl: line.product.images[0]?.url,
      }));

      const order: DemoOrderRecord = {
        id: generateDemoRef('DEMO-LPB'),
        createdAt: new Date().toISOString(),
        customerName: payload.customerName.trim(),
        customerPhone: payload.customerPhone.trim(),
        customerEmail: payload.customerEmail?.trim() || undefined,
        fulfillmentMode: payload.fulfillmentMode,
        deliveryZoneName,
        deliveryAddress:
          payload.fulfillmentMode === 'livraison_rabat'
            ? payload.deliveryAddress?.trim()
            : undefined,
        deliveryNote:
          payload.fulfillmentMode === 'livraison_rabat'
            ? payload.deliveryNote?.trim() || undefined
            : undefined,
        pickupDate: payload.pickupDate,
        pickupDateIso: payload.pickupDateIso,
        pickupSlot: payload.pickupSlot,
        items,
        subtotalCents,
        discountCents,
        discountLabel,
        feeCents,
        totalCents,
        itemCount: cartCount,
        paymentMethod: 'Paiement à la réception uniquement',
        cgvAccepted: true,
        orderStatus: 'nouvelle',
        fulfillmentStatus: 'a_preparer',
        paymentStatus: 'en_attente_reception',
      };

      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        cart: [],
        demoOrders: [order, ...prev.demoOrders],
      }));

      return { ok: true, order };
    },
    [state.cart, state.products, state.settings.fulfillment, cartCount]
  );

  const updateOrderStatuses = useCallback(
    (
      orderId: string,
      patch: Partial<{
        orderStatus: OrderLifecycleStatus;
        fulfillmentStatus: OrderFulfillmentStatus;
        paymentStatus: OrderPaymentStatus;
        internalNotes: string;
      }>
    ) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        demoOrders: prev.demoOrders.map((order) =>
          order.id === orderId ? { ...order, ...patch } : order
        ),
      }));
    },
    []
  );

  const submitCustomRequest = useCallback(
    (payload: Omit<CustomOrderRequest, 'id' | 'createdAt' | 'status' | 'history'>) => {
      const createdAt = new Date().toISOString();
      const entry: CustomOrderRequest = {
        ...payload,
        id: generateDemoRef('DEMO-CRM'),
        createdAt,
        status: 'Nouvelle demande',
        internalNotes: '',
        history: [
          {
            id: `hist-${Date.now()}`,
            timestamp: createdAt,
            note: 'Demande sur mesure enregistrée depuis le formulaire public.',
          },
        ],
      };
      setState((prev) => ({
        ...prev,
        updatedAt: createdAt,
        customRequests: [entry, ...prev.customRequests],
      }));
      return entry;
    },
    []
  );

  const updateCustomRequest = useCallback(
    (
      requestId: string,
      patch: { status?: CustomRequestStatus; internalNotes?: string; historyNote?: string }
    ) => {
      const now = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        updatedAt: now,
        customRequests: prev.customRequests.map((req) => {
          if (req.id !== requestId) return req;
          const nextHistory = [...(req.history || [])];
          if (patch.status && patch.status !== req.status) {
            nextHistory.unshift({
              id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: now,
              note: `Statut modifié : « ${req.status} » → « ${patch.status} ».`,
            });
          }
          if (patch.historyNote?.trim()) {
            nextHistory.unshift({
              id: `hist-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              timestamp: now,
              note: patch.historyNote.trim(),
            });
          }
          return {
            ...req,
            status: patch.status ?? req.status,
            internalNotes:
              patch.internalNotes !== undefined ? patch.internalNotes : req.internalNotes,
            history: nextHistory,
          };
        }),
      }));
    },
    []
  );

  const submitContactMessage = useCallback(
    (payload: Omit<ContactMessage, 'id' | 'createdAt'>) => {
      const entry: ContactMessage = {
        ...payload,
        id: generateDemoRef('DEMO-MSG'),
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        contactMessages: [entry, ...prev.contactMessages],
      }));
      return entry;
    },
    []
  );

  const updateSettings = useCallback((updater: (prev: DemoSettings) => DemoSettings) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      settings: updater(prev.settings),
    }));
  }, []);

  // Legacy homepage helpers (synchronisés avec CMS Accueil publié + brouillon)
  const toggleSectionVisibility = useCallback((sectionId: HomepageSectionType) => {
    setState((prev) => {
      const now = new Date().toISOString();
      const nextSections = prev.sections.map((section) =>
        section.id === sectionId ? { ...section, visible: !section.visible } : section
      );
      const accueil = prev.cmsPages.accueil;
      const syncBlocks = (blocks: CmsSectionBlock[]) =>
        blocks.map((b) => (b.id === sectionId ? { ...b, visible: !b.visible } : b));
      return {
        ...prev,
        updatedAt: now,
        sections: nextSections,
        cmsPages: {
          ...prev.cmsPages,
          accueil: {
            ...accueil,
            published: { ...accueil.published, sections: syncBlocks(accueil.published.sections), updatedAt: now },
            draft: { ...accueil.draft, sections: syncBlocks(accueil.draft.sections), updatedAt: now },
          },
        },
      };
    });
  }, []);

  const moveSectionOrder = useCallback(
    (sectionId: HomepageSectionType, direction: 'up' | 'down') => {
      setState((prev) => {
        const sorted = [...prev.sections].sort((a, b) => a.order - b.order);
        const index = sorted.findIndex((s) => s.id === sectionId);
        if (index < 0) return prev;
        const swapIndex = direction === 'up' ? index - 1 : index + 1;
        if (swapIndex < 0 || swapIndex >= sorted.length) return prev;
        const next = [...sorted];
        const temp = next[index];
        next[index] = next[swapIndex];
        next[swapIndex] = temp;
        const reordered = next.map((sec, idx) => ({ ...sec, order: idx + 1 }));
        const orderMap = new Map(reordered.map((s) => [s.id, s.order]));
        const now = new Date().toISOString();
        const accueil = prev.cmsPages.accueil;
        const reorderBlocks = (blocks: CmsSectionBlock[]) =>
          blocks
            .map((b) => ({ ...b, order: orderMap.get(b.id as HomepageSectionType) ?? b.order }))
            .sort((a, b) => a.order - b.order);

        return {
          ...prev,
          updatedAt: now,
          sections: reordered,
          cmsPages: {
            ...prev.cmsPages,
            accueil: {
              ...accueil,
              published: { ...accueil.published, sections: reorderBlocks(accueil.published.sections), updatedAt: now },
              draft: { ...accueil.draft, sections: reorderBlocks(accueil.draft.sections), updatedAt: now },
            },
          },
        };
      });
    },
    []
  );

  const updateSectionContent = useCallback(
    (
      sectionId: HomepageSectionType,
      patch: Partial<Pick<HomepageSectionConfig, 'eyebrow' | 'title' | 'subtitle' | 'ctaLabel'>>
    ) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        sections: prev.sections.map((section) =>
          section.id === sectionId ? { ...section, ...patch } : section
        ),
      }));
    },
    []
  );

  // CMS Draft / Preview / Publish / Revisions
  const updateCmsDraftSection = useCallback(
    (pageId: CmsPageId, sectionId: string, patch: Partial<CmsSectionBlock>) => {
      const now = new Date().toISOString();
      setState((prev) => {
        const page = prev.cmsPages[pageId];
        if (!page) return prev;
        const nextDraftSections = page.draft.sections.map((sec) =>
          sec.id === sectionId ? { ...sec, ...patch } : sec
        );
        return {
          ...prev,
          updatedAt: now,
          cmsPages: {
            ...prev.cmsPages,
            [pageId]: {
              ...page,
              hasUnpublishedChanges: true,
              draft: {
                ...page.draft,
                sections: nextDraftSections,
                updatedAt: now,
              },
            },
          },
        };
      });
    },
    []
  );

  const reorderCmsDraftSections = useCallback((pageId: CmsPageId, orderedIds: string[]) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const page = prev.cmsPages[pageId];
      if (!page) return prev;
      const byId = new Map(page.draft.sections.map((s) => [s.id, s]));
      const nextSections: CmsSectionBlock[] = [];
      orderedIds.forEach((id) => {
        const found = byId.get(id);
        if (found) nextSections.push({ ...found });
      });
      // Append any remaining blocks safely
      page.draft.sections.forEach((s) => {
        if (!orderedIds.includes(s.id)) nextSections.push({ ...s });
      });
      const renumbered = nextSections.map((s, idx) => ({ ...s, order: idx + 1 }));
      return {
        ...prev,
        updatedAt: now,
        cmsPages: {
          ...prev.cmsPages,
          [pageId]: {
            ...page,
            hasUnpublishedChanges: true,
            draft: {
              ...page.draft,
              sections: renumbered,
              updatedAt: now,
            },
          },
        },
      };
    });
  }, []);

  const saveCmsDraft = useCallback((pageId: CmsPageId) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const page = prev.cmsPages[pageId];
      if (!page) return prev;
      return {
        ...prev,
        updatedAt: now,
        cmsPages: {
          ...prev.cmsPages,
          [pageId]: {
            ...page,
            hasUnpublishedChanges: true,
            draft: {
              ...page.draft,
              updatedAt: now,
            },
          },
        },
      };
    });
  }, []);

  const publishCmsPage = useCallback((pageId: CmsPageId, summary?: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const page = prev.cmsPages[pageId];
      if (!page) return prev;

      const publishedCopy = {
        ...page.draft,
        sections: page.draft.sections.map((s) => ({ ...s })),
        updatedAt: now,
      };

      const newRevision = {
        id: `rev-${pageId}-${Date.now()}`,
        createdAt: now,
        summary: summary?.trim() || `Publication du ${new Date(now).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`,
        snapshot: {
          ...page.published,
          sections: page.published.sections.map((s) => ({ ...s })),
        },
      };

      const nextSections =
        pageId === 'accueil' ? toHomepageSections(publishedCopy.sections) : prev.sections;

      return {
        ...prev,
        updatedAt: now,
        sections: nextSections,
        cmsPages: {
          ...prev.cmsPages,
          [pageId]: {
            ...page,
            published: publishedCopy,
            draft: {
              ...publishedCopy,
              sections: publishedCopy.sections.map((s) => ({ ...s })),
            },
            hasUnpublishedChanges: false,
            revisions: [newRevision, ...page.revisions].slice(0, 15),
          },
        },
      };
    });
  }, []);

  const discardCmsDraft = useCallback((pageId: CmsPageId) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const page = prev.cmsPages[pageId];
      if (!page) return prev;
      return {
        ...prev,
        updatedAt: now,
        cmsPages: {
          ...prev.cmsPages,
          [pageId]: {
            ...page,
            hasUnpublishedChanges: false,
            draft: {
              ...page.published,
              sections: page.published.sections.map((s) => ({ ...s })),
              updatedAt: now,
            },
          },
        },
      };
    });
  }, []);

  const restoreCmsRevisionToDraft = useCallback((pageId: CmsPageId, revisionId: string) => {
    const now = new Date().toISOString();
    setState((prev) => {
      const page = prev.cmsPages[pageId];
      if (!page) return prev;
      const rev = page.revisions.find((r) => r.id === revisionId);
      if (!rev) return prev;
      return {
        ...prev,
        updatedAt: now,
        cmsPages: {
          ...prev.cmsPages,
          [pageId]: {
            ...page,
            hasUnpublishedChanges: true,
            draft: {
              ...rev.snapshot,
              sections: rev.snapshot.sections.map((s) => ({ ...s })),
              updatedAt: now,
            },
          },
        },
      };
    });
  }, []);

  const saveFaqItem = useCallback((item: FaqItem) => {
    setState((prev) => {
      const exists = prev.faq.some((f) => f.id === item.id);
      const nextFaq = exists
        ? prev.faq.map((f) => (f.id === item.id ? item : f))
        : [...prev.faq, item];
      return { ...prev, updatedAt: new Date().toISOString(), faq: nextFaq };
    });
  }, []);

  const deleteFaqItem = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      faq: prev.faq.filter((f) => f.id !== id),
    }));
  }, []);

  // Products CRUD
  const saveProduct = useCallback((product: Product) => {
    setState((prev) => {
      const exists = prev.products.some((p) => p.id === product.id);
      const nextProducts = exists
        ? prev.products.map((p) => (p.id === product.id ? product : p))
        : [...prev.products, product];
      return { ...prev, updatedAt: new Date().toISOString(), products: nextProducts };
    });
  }, []);

  const deleteProduct = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      products: prev.products.filter((p) => p.id !== productId),
      cart: prev.cart.filter((i) => i.productId !== productId),
    }));
  }, []);

  const toggleProductPublished = useCallback((productId: string) => {
    setState((prev) => ({
      ...prev,
      updatedAt: new Date().toISOString(),
      products: prev.products.map((p) =>
        p.id === productId ? { ...p, published: !p.published } : p
      ),
    }));
  }, []);

  const updateProductAvailability = useCallback(
    (productId: string, availability: ProductAvailability) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        products: prev.products.map((product) =>
          product.id === productId ? { ...product, availability } : product
        ),
      }));
    },
    []
  );

  // Media Library CRUD
  const addMediaAsset = useCallback(
    (asset: Omit<MediaAsset, 'id' | 'createdAt'>): MediaAsset => {
      const created: MediaAsset = {
        ...asset,
        id: `media-up-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        updatedAt: created.createdAt,
        mediaLibrary: [created, ...prev.mediaLibrary],
      }));
      return created;
    },
    []
  );

  const updateMediaAsset = useCallback(
    (id: string, patch: Partial<Pick<MediaAsset, 'title' | 'alt' | 'visibility'>>) => {
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        mediaLibrary: prev.mediaLibrary.map((m) => (m.id === id ? { ...m, ...patch } : m)),
      }));
    },
    []
  );

  const deleteMediaAsset = useCallback(
    (id: string): MediaDeleteResult => {
      const target = state.mediaLibrary.find((m) => m.id === id);
      if (!target) {
        return { ok: false, reason: 'Média introuvable.' };
      }
      if (target.id === 'media-logo-lpb') {
        return {
          ok: false,
          reason: 'Le logo officiel LE PAIN BUL est protégé et ne peut pas être supprimé.',
          usages: ['Identité globale (Header & Footer)'],
        };
      }
      const usages = getMediaUsageReferences(target.url, state);
      if (usages.length > 0) {
        return {
          ok: false,
          reason: `Suppression impossible : ce média est actuellement utilisé dans ${usages.length} emplacement(s).`,
          usages,
        };
      }
      setState((prev) => ({
        ...prev,
        updatedAt: new Date().toISOString(),
        mediaLibrary: prev.mediaLibrary.filter((m) => m.id !== id),
      }));
      return { ok: true };
    },
    [state]
  );

  // Demo Data Management
  const loadSampleDemoData = useCallback(() => {
    const sample = createSampleDemoData();
    setState((prev) => {
      const existingOrderIds = new Set(prev.demoOrders.map((o) => o.id));
      const existingReqIds = new Set(prev.customRequests.map((r) => r.id));
      const existingMsgIds = new Set(prev.contactMessages.map((m) => m.id));
      return {
        ...prev,
        updatedAt: new Date().toISOString(),
        demoOrders: [
          ...sample.demoOrders.filter((o) => !existingOrderIds.has(o.id)),
          ...prev.demoOrders,
        ],
        customRequests: [
          ...sample.customRequests.filter((r) => !existingReqIds.has(r.id)),
          ...prev.customRequests,
        ],
        contactMessages: [
          ...sample.contactMessages.filter((m) => !existingMsgIds.has(m.id)),
          ...prev.contactMessages,
        ],
      };
    });
  }, []);

  const prepareClientPresentationState = useCallback(() => {
    const freshPresentation = createCleanDemoState(true);
    setState(freshPresentation);
    setActiveProductModalId(null);
    setCartOpen(false);
  }, []);

  const exportDemoStateJson = useCallback(() => {
    return JSON.stringify(state, null, 2);
  }, [state]);

  const importDemoStateJson = useCallback((rawJson: string): ImportStateResult => {
    try {
      const parsed = JSON.parse(rawJson);
      const validation = validateImportedDemoState(parsed);
      if (!validation.ok || !validation.state) {
        return { ok: false, error: validation.error || 'Fichier JSON invalide.' };
      }
      setState(hydrateParsedState(validation.state));
      return { ok: true };
    } catch {
      return {
        ok: false,
        error: 'Le fichier sélectionné n’est pas un JSON syntaxiquement valide.',
      };
    }
  }, []);

  const resetDemoStore = useCallback(() => {
    const cleanEmpty = createCleanDemoState(false);
    setState(cleanEmpty);
    setActiveProductModalId(null);
    setCartOpen(false);
    try {
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // ignore
    }
  }, []);

  const value = useMemo<LpbStoreContextValue>(
    () => ({
      state,
      isHydrated,
      storageError,
      dismissStorageError,
      isCartOpen,
      setCartOpen,
      isSearchOpen,
      setSearchOpen,
      activeProductModalId,
      openProductModal,
      closeProductModal,
      cartCount,
      cartSubtotalCents,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      submitDemoOrder,
      updateOrderStatuses,
      submitCustomRequest,
      updateCustomRequest,
      submitContactMessage,
      updateSettings,
      toggleSectionVisibility,
      moveSectionOrder,
      updateSectionContent,
      updateCmsDraftSection,
      reorderCmsDraftSections,
      saveCmsDraft,
      publishCmsPage,
      discardCmsDraft,
      restoreCmsRevisionToDraft,
      saveFaqItem,
      deleteFaqItem,
      saveProduct,
      deleteProduct,
      toggleProductPublished,
      updateProductAvailability,
      addMediaAsset,
      updateMediaAsset,
      deleteMediaAsset,
      getProductById,
      getProductBySlug,
      getOrderById,
      loadSampleDemoData,
      prepareClientPresentationState,
      exportDemoStateJson,
      importDemoStateJson,
      resetDemoStore,
    }),
    [
      state,
      isHydrated,
      storageError,
      dismissStorageError,
      isCartOpen,
      isSearchOpen,
      activeProductModalId,
      openProductModal,
      closeProductModal,
      cartCount,
      cartSubtotalCents,
      addToCart,
      updateCartQuantity,
      removeFromCart,
      clearCart,
      submitDemoOrder,
      updateOrderStatuses,
      submitCustomRequest,
      updateCustomRequest,
      submitContactMessage,
      updateSettings,
      toggleSectionVisibility,
      moveSectionOrder,
      updateSectionContent,
      updateCmsDraftSection,
      reorderCmsDraftSections,
      saveCmsDraft,
      publishCmsPage,
      discardCmsDraft,
      restoreCmsRevisionToDraft,
      saveFaqItem,
      deleteFaqItem,
      saveProduct,
      deleteProduct,
      toggleProductPublished,
      updateProductAvailability,
      addMediaAsset,
      updateMediaAsset,
      deleteMediaAsset,
      getProductById,
      getProductBySlug,
      getOrderById,
      loadSampleDemoData,
      prepareClientPresentationState,
      exportDemoStateJson,
      importDemoStateJson,
      resetDemoStore,
    ]
  );

  return <LpbStoreContext.Provider value={value}>{children}</LpbStoreContext.Provider>;
};

export function useLpbStore(): LpbStoreContextValue {
  const ctx = useContext(LpbStoreContext);
  if (!ctx) {
    throw new Error('useLpbStore doit être utilisé à l’intérieur de LpbStoreProvider.');
  }
  return ctx;
}
