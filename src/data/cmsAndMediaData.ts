import {
  CmsPageId,
  CmsPageRecord,
  CmsSectionBlock,
  ContactMessage,
  CustomOrderRequest,
  DemoOrderRecord,
  HomepageSectionConfig,
  MediaAsset,
} from '../types/lpb';
import { toIsoDateOnly } from '../utils/fulfillment';

export const PACK_ASSETS = {
  logo: '/assets/aistudio/image_76833d1b.png',
  officialChocolateFront: '/assets/aistudio/image_18b67d10.png',
  officialChocolateCenter: '/assets/aistudio/image_ef79bef1.png',
  tempHeroTable: '/src/assets/images/hero_patisserie_table_1795172889769.jpg',
  tempBerryTart: '/src/assets/images/pastry_tarte_fruits_rouges_1795172857184.jpg',
  tempViennoiserie: '/src/assets/images/pastry_viennoiserie_artisanale_1795172873291.jpg',
  tempVanillaPraline: '/src/assets/images/pastry_entremets_vanille_praline_1795172878896.jpg',
  tempAtelier: '/src/assets/images/atelier_savoir_faire_maison_1795172858068.jpg',
  tempCustomCake: '/src/assets/images/creation_sur_mesure_evenement_1795172867714.jpg',
  tempBoutiqueRabat: '/src/assets/images/boutique_rabat_architecture_1795172860912.jpg',
  tempLemonTart: '/src/assets/images/pastry_tarte_citron_yuzu_1795173787703.jpg',
  tempMillefeuille: '/src/assets/images/pastry_millefeuille_vanille_1795173775182.jpg',
  tempChocolateBox: '/src/assets/images/pastry_coffret_chocolats_artisanaux_1795173762511.jpg',
  tempPainChocolat: '/src/assets/images/pastry_pain_chocolat_feuillete_1795173762102.jpg',
  tempSharingCake: '/src/assets/images/pastry_gateau_partage_chocolat_1795173780705.jpg',
} as const;

const BASELINE_DATE = '2026-11-01T09:00:00.000Z';

export const INITIAL_MEDIA_LIBRARY: MediaAsset[] = [
  {
    id: 'media-logo-lpb',
    title: 'Logo officiel LE PAIN BUL (1928)',
    url: PACK_ASSETS.logo,
    alt: 'LE PAIN BUL — Maison de qualité fondée depuis 1928',
    visibility: 'public',
    source: 'official',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-official-choco-center',
    title: 'Photo officielle — Carré Noir 1928 (centre)',
    url: PACK_ASSETS.officialChocolateCenter,
    alt: 'Photographie officielle Le Pain Bul : entremet carré chocolat noir avec plaque maison',
    visibility: 'public',
    source: 'official',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-official-choco-front',
    title: 'Photo officielle — Entremets chocolat (vitrine)',
    url: PACK_ASSETS.officialChocolateFront,
    alt: 'Photographie officielle Le Pain Bul : alignement d’entremets chocolat noir en vitrine',
    visibility: 'public',
    source: 'official',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-hero-table',
    title: 'Hero éditorial — Table de pâtisserie',
    url: PACK_ASSETS.tempHeroTable,
    alt: 'Table de pâtisserie artisanale présentant un entremet chocolat, une viennoiserie dorée et des fruits rouges',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-berry-tart',
    title: 'Tarte aux fruits rouges',
    url: PACK_ASSETS.tempBerryTart,
    alt: 'Tartelette fine aux framboises et mûres fraîches',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-viennoiserie',
    title: 'Croissant au beurre fin',
    url: PACK_ASSETS.tempViennoiserie,
    alt: 'Croissant artisanal feuilleté au beurre fin',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-vanilla-praline',
    title: 'Entremet vanille & praliné',
    url: PACK_ASSETS.tempVanillaPraline,
    alt: 'Entremet individuel vanille de Madagascar et praliné noisette',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-atelier',
    title: 'Atelier & savoir-faire pâtissier',
    url: PACK_ASSETS.tempAtelier,
    alt: 'Gestuelle d’atelier pâtissier lors de la finition d’un entremet',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-custom-cake',
    title: 'Gâteau de réception sur mesure',
    url: PACK_ASSETS.tempCustomCake,
    alt: 'Gâteau de célébration à étages en finition ivoire',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-boutique-rabat',
    title: 'Boutique Rabat — Intérieur architectural',
    url: PACK_ASSETS.tempBoutiqueRabat,
    alt: 'Intérieur architectural d’une boutique de pâtisserie à Rabat',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-lemon-tart',
    title: 'Tarte citron & yuzu meringuée',
    url: PACK_ASSETS.tempLemonTart,
    alt: 'Tartelette au citron et yuzu surmontée d’une meringue italienne dorée',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-millefeuille',
    title: 'Millefeuille vanille caramélisé',
    url: PACK_ASSETS.tempMillefeuille,
    alt: 'Millefeuille feuilletage inversé caramélisé et crème légère vanille',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-choco-box',
    title: 'Coffret chocolats artisanaux',
    url: PACK_ASSETS.tempChocolateBox,
    alt: 'Coffret de bonbons de chocolat noir et praliné',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-pain-chocolat',
    title: 'Pain au chocolat feuilleté',
    url: PACK_ASSETS.tempPainChocolat,
    alt: 'Pain au chocolat pur beurre au feuilletage doré',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-sharing-cake',
    title: 'Gâteau à partager chocolat',
    url: PACK_ASSETS.tempSharingCake,
    alt: 'Grand entremet chocolat à partager pour 6 à 8 convives',
    visibility: 'public',
    source: 'pack',
    createdAt: BASELINE_DATE,
  },
  {
    id: 'media-internal-ref',
    title: 'Archive vitrine — Usage interne uniquement',
    url: '/assets/aistudio/image_cfdd23b7.png',
    alt: 'Planche de référence photographique interne Le Pain Bul',
    visibility: 'private',
    source: 'official',
    createdAt: BASELINE_DATE,
  },
];

function cloneSections(sections: CmsSectionBlock[]): CmsSectionBlock[] {
  return sections.map((s) => ({ ...s }));
}

export function createInitialCmsPages(
  homeSections: HomepageSectionConfig[]
): Record<CmsPageId, CmsPageRecord> {
  const homeBlocks: CmsSectionBlock[] = homeSections.map((sec) => ({
    ...sec,
    templateKey: sec.id,
  }));

  const notreMaisonBlocks: CmsSectionBlock[] = [
    {
      id: 'nm-intro',
      templateKey: 'editorialIntro',
      label: 'Introduction éditoriale',
      lockedOrder: true,
      visible: true,
      order: 1,
      eyebrow: 'Notre Maison · Rabat depuis 1928',
      title: 'Un héritage pâtissier guidé par la retenue et la précision.',
      subtitle:
        'Établie à Rabat depuis 1928, la Maison LE PAIN BUL défend une approche lisible de la pâtisserie : des textures nettes, des équilibres maîtrisés et une fabrication soignée pour les instants du quotidien comme pour les grandes tables.',
    },
    {
      id: 'nm-gallery',
      templateKey: 'officialGallery',
      label: 'Photographies officielles & Atelier',
      visible: true,
      order: 2,
      title: 'Signature chocolat noir & gestuelle d’atelier',
      subtitle: 'Photographie officielle LE PAIN BUL — Entremets chocolat noir en vitrine.',
      imageUrl: PACK_ASSETS.officialChocolateCenter,
      imageAlt:
        'Photographie officielle Le Pain Bul : entremet carré chocolat noir avec plaque maison',
      isOfficialPhoto: true,
    },
    {
      id: 'nm-pillars',
      templateKey: 'savoirFairePillars',
      label: 'Piliers du savoir-faire',
      visible: true,
      order: 3,
      eyebrow: 'Savoir-faire',
      title: 'L’exigence du temps et du geste',
      subtitle:
        'Ancrage à Rabat depuis 1928, justesse des matières premières et régularité quotidienne des températures et des montages.',
    },
    {
      id: 'nm-boutique-banner',
      templateKey: 'boutiqueBanner',
      label: 'Bandeau adresse unique Rabat',
      visible: true,
      order: 4,
      eyebrow: 'Une adresse unique à Rabat',
      title: '10 Avenue Amir Moulay Abdellah, Rabat 10000',
      subtitle:
        'Retrouvez l’ensemble de nos pâtisseries, viennoiseries, chocolats et gâteaux à partager sur commande en ligne ou directement au comptoir de notre boutique de Rabat.',
      ctaLabel: 'Découvrir l’E-Shop',
      ctaTo: '/e-shop',
    },
  ];

  const customBlocks: CmsSectionBlock[] = [
    {
      id: 'csm-hero',
      templateKey: 'customHero',
      label: 'Hero Créations sur mesure',
      lockedOrder: true,
      visible: true,
      order: 1,
      eyebrow: 'Créations sur mesure · Rabat',
      title: 'Imaginer une pièce dédiée à votre réception',
      subtitle:
        'Pour un mariage, une réception familiale ou un événement d’entreprise à Rabat, la Maison LE PAIN BUL étudie avec vous une création hors catalogue : proportions, équilibre des saveurs et présentation sobre accordée à votre table.',
      body: 'Les demandes sur mesure sont traitées indépendamment de l’E-Shop et du panier. Elles ne donnent lieu à aucun devis automatique ni paiement en ligne.',
      ctaLabel: 'Déposer une demande',
      imageUrl: PACK_ASSETS.tempCustomCake,
      imageAlt: 'Gâteau de réception à étages minimaliste en finition ivoire',
      isOfficialPhoto: false,
    },
    {
      id: 'csm-types',
      templateKey: 'creationTypes',
      label: 'Types de réalisations',
      visible: true,
      order: 2,
      eyebrow: 'Types de réalisations',
      title: 'Des formats pensés pour chaque occasion',
    },
    {
      id: 'csm-steps',
      templateKey: 'howItWorks',
      label: 'Fonctionnement en 3 étapes',
      visible: true,
      order: 3,
      eyebrow: 'Comment fonctionne une demande sur mesure',
      title: 'Un accompagnement simple, sans tarif automatique',
    },
    {
      id: 'csm-form',
      templateKey: 'customForm',
      label: 'Formulaire de demande dédiée',
      visible: true,
      order: 4,
      eyebrow: 'Demande personnalisée',
      title: 'Présenter votre projet à l’atelier',
      subtitle:
        'Cette demande est entièrement indépendante de votre panier E-Shop. Aucun montant n’est calculé automatiquement et aucun paiement n’est demandé sur cette page.',
    },
  ];

  const boutiqueBlocks: CmsSectionBlock[] = [
    {
      id: 'bc-header',
      templateKey: 'boutiqueHeader',
      label: 'En-tête Boutique Rabat',
      lockedOrder: true,
      visible: true,
      order: 1,
      eyebrow: 'Boutique unique & Contact · Rabat',
      title: 'Nous rendre visite à Rabat',
      subtitle:
        'Un seul point de vente physique est prévu en Phase 1 à Rabat. Les créneaux de retrait en ligne sont indépendants des horaires d’ouverture de la boutique.',
    },
    {
      id: 'bc-info',
      templateKey: 'boutiqueDetails',
      label: 'Photographie & Coordonnées Phase 1',
      visible: true,
      order: 2,
      title: 'Boutique LE PAIN BUL — Rabat',
      imageUrl: PACK_ASSETS.tempBoutiqueRabat,
      imageAlt: 'Intérieur architectural d’une boutique de pâtisserie à Rabat',
      isOfficialPhoto: false,
    },
    {
      id: 'bc-form',
      templateKey: 'contactForm',
      label: 'Formulaire de contact local',
      visible: true,
      order: 3,
      title: 'Écrire à la Maison',
      subtitle:
        'Une question sur une création, les allergènes ou votre passage en boutique ? Laissez-nous un message.',
    },
  ];

  const faqBlocks: CmsSectionBlock[] = [
    {
      id: 'faq-header',
      templateKey: 'faqHeader',
      label: 'Introduction FAQ',
      lockedOrder: true,
      visible: true,
      order: 1,
      eyebrow: 'Informations pratiques',
      title: 'Questions fréquentes',
      subtitle:
        'Les réponses ci-dessous s’adaptent automatiquement aux services activés dans la boutique de démonstration (retrait, livraison, paiement à la réception et créations sur mesure).',
    },
    {
      id: 'faq-services',
      templateKey: 'faqServiceSummary',
      label: 'Rappel des services actifs',
      visible: true,
      order: 2,
      title: 'Services disponibles actuellement',
    },
    {
      id: 'faq-list',
      templateKey: 'faqAccordion',
      label: 'Questions & réponses filtrables',
      visible: true,
      order: 3,
      title: 'Catalogue de réponses',
    },
  ];

  const buildPage = (
    id: CmsPageId,
    label: string,
    route: string,
    description: string,
    pageTitle: string,
    blocks: CmsSectionBlock[]
  ): CmsPageRecord => {
    const snapshot = {
      pageTitle,
      sections: cloneSections(blocks),
      updatedAt: BASELINE_DATE,
    };
    return {
      id,
      label,
      route,
      description,
      published: snapshot,
      draft: {
        pageTitle,
        sections: cloneSections(blocks),
        updatedAt: BASELINE_DATE,
      },
      hasUnpublishedChanges: false,
      revisions: [
        {
          id: `rev-${id}-initial`,
          createdAt: BASELINE_DATE,
          summary: 'Version initiale de référence',
          snapshot: {
            pageTitle,
            sections: cloneSections(blocks),
            updatedAt: BASELINE_DATE,
          },
        },
      ],
    };
  };

  return {
    accueil: buildPage(
      'accueil',
      'Accueil',
      '/',
      '8 sections éditoriales prédéfinies de la page d’accueil LE PAIN BUL.',
      'LE PAIN BUL — Accueil',
      homeBlocks
    ),
    'notre-maison': buildPage(
      'notre-maison',
      'Notre Maison',
      '/notre-maison',
      'Histoire sobre depuis 1928, photographies officielles et piliers de savoir-faire.',
      'Notre Maison · Rabat depuis 1928',
      notreMaisonBlocks
    ),
    'creations-sur-mesure': buildPage(
      'creations-sur-mesure',
      'Créations sur mesure',
      '/creations-sur-mesure',
      'Présentation commerciale des pièces d’événement et formulaire dédié séparé du panier.',
      'Créations sur mesure',
      customBlocks
    ),
    'boutique-contact': buildPage(
      'boutique-contact',
      'Boutique & Contact',
      '/boutique-contact',
      'Adresse unique Phase 1 à Rabat, horaires de référence et formulaire de contact.',
      'Boutique & Contact',
      boutiqueBlocks
    ),
    faq: buildPage(
      'faq',
      'FAQ',
      '/faq',
      'Questions fréquentes filtrables et adaptées automatiquement aux services actifs.',
      'Questions fréquentes',
      faqBlocks
    ),
  };
}

function addDays(base: Date, days: number): { iso: string; label: string } {
  const d = new Date(base);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + days);
  const formatted = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(d);
  return {
    iso: toIsoDateOnly(d),
    label: formatted.charAt(0).toUpperCase() + formatted.slice(1),
  };
}

/**
 * Jeu de données d'exemple simulées pour présentation client (clairement identifiées isSampleData: true).
 */
export function createSampleDemoData(): {
  demoOrders: DemoOrderRecord[];
  customRequests: CustomOrderRequest[];
  contactMessages: ContactMessage[];
} {
  const now = new Date();
  const d1 = addDays(now, 1);
  const d2 = addDays(now, 2);
  const d3 = addDays(now, 3);
  const d0 = addDays(now, 0);

  const demoOrders: DemoOrderRecord[] = [
    {
      id: 'DEMO-LPB-EX-101',
      createdAt: new Date(now.getTime() - 2 * 3600 * 1000).toISOString(),
      customerName: 'Nadia Benjelloun (Exemple)',
      customerPhone: '+212 6 00 11 22 33',
      customerEmail: 'nadia.exemple@lepainbul.demo',
      fulfillmentMode: 'retrait_boutique',
      pickupDate: d1.label,
      pickupDateIso: d1.iso,
      pickupSlot: 'Après-midi (15h00 – 18h00)',
      items: [
        {
          productId: 'prod-carre-noir-1928',
          productTitle: 'Le Carré Noir 1928',
          variantId: 'var-cn-6p',
          variantLabel: '6 personnes · Chocolat Noir 70 %',
          quantity: 1,
          unitPriceCents: 31000,
          lineTotalCents: 31000,
          imageUrl: PACK_ASSETS.officialChocolateCenter,
        },
        {
          productId: 'prod-millefeuille-vanille',
          productTitle: 'Millefeuille Vanille de Madagascar',
          variantId: 'var-mf-ind',
          variantLabel: 'Individuel',
          quantity: 2,
          unitPriceCents: 4600,
          lineTotalCents: 9200,
          imageUrl: PACK_ASSETS.tempMillefeuille,
        },
      ],
      subtotalCents: 40200,
      discountCents: 0,
      feeCents: 0,
      totalCents: 40200,
      itemCount: 3,
      paymentMethod: 'Paiement à la réception uniquement',
      cgvAccepted: true,
      orderStatus: 'nouvelle',
      fulfillmentStatus: 'a_preparer',
      paymentStatus: 'en_attente_reception',
      internalNotes: 'Donnée simulée de démonstration — boîte cadeau sobre souhaitée.',
      isSampleData: true,
    },
    {
      id: 'DEMO-LPB-EX-102',
      createdAt: new Date(now.getTime() - 5 * 3600 * 1000).toISOString(),
      customerName: 'Karim Tazi (Exemple)',
      customerPhone: '+212 6 00 44 55 66',
      customerEmail: 'karim.exemple@lepainbul.demo',
      fulfillmentMode: 'livraison_rabat',
      deliveryZoneName: 'Agdal & Hay Riad',
      deliveryAddress: '18 Avenue Fal Ould Oumeir, Appt 4, Agdal, Rabat',
      deliveryNote: 'Appeler à l’arrivée devant la résidence.',
      pickupDate: d1.label,
      pickupDateIso: d1.iso,
      pickupSlot: 'Midi (12h30 – 14h30)',
      items: [
        {
          productId: 'prod-coffret-chocolats-signature',
          productTitle: 'Coffret Dégustation Chocolats 1928',
          variantId: 'var-choc-24',
          variantLabel: 'Coffret 24 pièces · Assortiment Maison',
          quantity: 2,
          unitPriceCents: 34000,
          lineTotalCents: 68000,
          imageUrl: PACK_ASSETS.tempChocolateBox,
        },
      ],
      subtotalCents: 68000,
      discountCents: 6800,
      discountLabel: 'Remise démonstration (-10 %) (DEMO10)',
      feeCents: 3500,
      totalCents: 64700,
      itemCount: 2,
      paymentMethod: 'Paiement à la réception uniquement',
      cgvAccepted: true,
      orderStatus: 'confirmee',
      fulfillmentStatus: 'en_preparation',
      paymentStatus: 'en_attente_reception',
      internalNotes: 'Commande d’exemple en cours de préparation à l’atelier chocolat.',
      isSampleData: true,
    },
    {
      id: 'DEMO-LPB-EX-103',
      createdAt: new Date(now.getTime() - 22 * 3600 * 1000).toISOString(),
      customerName: 'Salma El Fassi (Exemple)',
      customerPhone: '+212 6 00 77 88 99',
      fulfillmentMode: 'retrait_boutique',
      pickupDate: d2.label,
      pickupDateIso: d2.iso,
      pickupSlot: 'Fin de journée (18h00 – 20h00)',
      items: [
        {
          productId: 'prod-tarte-citron-yuzu',
          productTitle: 'Tarte Citron & Yuzu Meringuée',
          variantId: 'var-cy-6p',
          variantLabel: '6 personnes',
          quantity: 1,
          unitPriceCents: 27000,
          lineTotalCents: 27000,
          imageUrl: PACK_ASSETS.tempLemonTart,
        },
      ],
      subtotalCents: 27000,
      discountCents: 0,
      feeCents: 0,
      totalCents: 27000,
      itemCount: 1,
      paymentMethod: 'Paiement à la réception uniquement',
      cgvAccepted: true,
      orderStatus: 'confirmee',
      fulfillmentStatus: 'prete',
      paymentStatus: 'en_attente_reception',
      internalNotes: 'Prête au comptoir réfrigéré — paiement attendu au retrait.',
      isSampleData: true,
    },
    {
      id: 'DEMO-LPB-EX-104',
      createdAt: new Date(now.getTime() - 48 * 3600 * 1000).toISOString(),
      customerName: 'Omar Chraibi (Exemple)',
      customerPhone: '+212 6 00 99 10 20',
      fulfillmentMode: 'livraison_rabat',
      deliveryZoneName: 'Rabat Centre & Hassan',
      deliveryAddress: '42 Avenue Mohammed V, Hassan, Rabat',
      pickupDate: d0.label,
      pickupDateIso: d0.iso,
      pickupSlot: 'Après-midi (15h00 – 18h30)',
      items: [
        {
          productId: 'prod-royal-chocolat-partage',
          productTitle: 'L’Intemporel Chocolat à Partager',
          variantId: 'var-roy-8p',
          variantLabel: '8 personnes · Noir Intense',
          quantity: 1,
          unitPriceCents: 44000,
          lineTotalCents: 44000,
          imageUrl: PACK_ASSETS.tempSharingCake,
        },
      ],
      subtotalCents: 44000,
      discountCents: 0,
      feeCents: 2500,
      totalCents: 46500,
      itemCount: 1,
      paymentMethod: 'Paiement à la réception uniquement',
      cgvAccepted: true,
      orderStatus: 'cloturee',
      fulfillmentStatus: 'remise_ou_livree',
      paymentStatus: 'payee_a_la_reception',
      internalNotes: 'Exemple illustrant une commande remise et réglée à la réception.',
      isSampleData: true,
    },
  ];

  const customRequests: CustomOrderRequest[] = [
    {
      id: 'DEMO-CRM-EX-201',
      createdAt: new Date(now.getTime() - 14 * 3600 * 1000).toISOString(),
      fullName: 'Inès Alaoui (Exemple)',
      phone: '+212 6 00 31 41 59',
      email: 'ines.exemple@lepainbul.demo',
      eventType: 'Mariage ou fiançailles',
      eventDate: d3.iso,
      guests: '80 à 150 personnes',
      notes:
        'Pièce montée sobre sur 3 étages, finition ivoire mat, cœur chocolat noir 70 % et praliné noisette.',
      status: 'En étude',
      internalNotes: 'Vérifier disponibilité du socle travertin et rappeler la cliente demain matin.',
      history: [
        {
          id: 'hist-1',
          timestamp: new Date(now.getTime() - 14 * 3600 * 1000).toISOString(),
          note: 'Demande sur mesure simulée enregistrée depuis le formulaire public.',
        },
        {
          id: 'hist-2',
          timestamp: new Date(now.getTime() - 6 * 3600 * 1000).toISOString(),
          note: 'Statut passé à « En étude » par l’équipe atelier (démo).',
        },
      ],
      isSampleData: true,
    },
    {
      id: 'DEMO-CRM-EX-202',
      createdAt: new Date(now.getTime() - 3 * 3600 * 1000).toISOString(),
      fullName: 'Cabinet Atlas Conseil (Exemple)',
      phone: '+212 5 37 00 45 89',
      email: 'accueil.exemple@atlas.demo',
      eventType: 'Événement d’entreprise',
      eventDate: addDays(now, 10).iso,
      guests: '40 à 80 personnes',
      notes:
        'Assortiment de mignardises pâtissières et mini-coffrets chocolats pour une conférence à Rabat.',
      status: 'Nouvelle demande',
      internalNotes: '',
      history: [
        {
          id: 'hist-3',
          timestamp: new Date(now.getTime() - 3 * 3600 * 1000).toISOString(),
          note: 'Demande sur mesure simulée enregistrée depuis le formulaire public.',
        },
      ],
      isSampleData: true,
    },
  ];

  const contactMessages: ContactMessage[] = [
    {
      id: 'DEMO-MSG-EX-301',
      createdAt: new Date(now.getTime() - 9 * 3600 * 1000).toISOString(),
      fullName: 'Mehdi Kettani (Exemple)',
      email: 'mehdi.exemple@lepainbul.demo',
      phone: '+212 6 00 22 33 44',
      subject: 'Question sur les allergènes',
      message:
        'Bonjour, pouvez-vous confirmer la présence éventuelle de fruits à coque dans le Carré Noir 1928 ? Merci.',
      isSampleData: true,
    },
  ];

  return { demoOrders, customRequests, contactMessages };
}
