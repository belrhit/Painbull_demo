import { HomepageSectionConfig, LpbStoreState } from '../types/lpb';
import {
  createInitialCmsPages,
  createSampleDemoData,
  INITIAL_MEDIA_LIBRARY,
} from './cmsAndMediaData';

export const STORE_VERSION = 4;
export const STORAGE_KEY = 'lpb-demo:v1';
export const LEGACY_STORAGE_KEY = 'lpb_demo_store_v1';

export const BRAND_ASSETS = {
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

/** Jours de préparation produits : Mardi (2) au Dimanche (0), fermé le Lundi (1) */
const OPEN_DAYS_TUE_SUN = [0, 2, 3, 4, 5, 6];
const WEEKEND_DAYS = [0, 5, 6];

const BASE_INITIAL_STATE: Omit<LpbStoreState, 'cmsPages' | 'mediaLibrary'> = {
  version: STORE_VERSION,
  schemaId: 'lpb-demo:v1',
  updatedAt: new Date().toISOString(),
  settings: {
    brandName: 'LE PAIN BUL',
    foundedYear: '1928',
    city: 'Rabat',
    announcementBar: {
      enabled: false,
      message: 'Retrait en boutique à Rabat — Paiement à la réception uniquement.',
      linkLabel: 'Voir la boutique',
      linkTo: '/boutique-contact',
    },
    boutique: {
      title: 'Boutique LE PAIN BUL — Rabat',
      addressLine1: '10 Avenue Amir Moulay Abdellah',
      addressLine2: 'Rabat 10000, Maroc',
      neighborhood: 'Centre-ville de Rabat (boutique unique en Phase 1)',
      hoursPrimary: '06h00 – 22h30',
      hoursValidationNote: 'Horaires de référence communiqués sous réserve de validation client.',
      hoursSecondary: 'Ouverture quotidienne de référence · Créneaux de commande paramétrés séparément',
      phone: '+212 5 37 00 19 28',
      email: 'contact-demo@lepainbul.example',
      whatsappNumber: '',
      pickupNote:
        'Un seul point de vente physique est prévu en Phase 1 à Rabat. Les créneaux de retrait en ligne sont indépendants des horaires d’ouverture de la boutique.',
    },
    fulfillment: {
      pickupEnabled: true,
      deliveryEnabled: true,
      pickupFeeCents: 0,
      pickupSlots: [
        { id: 'matin', label: 'Matin', range: '09h00 – 11h30', enabled: true },
        { id: 'midi', label: 'Midi', range: '12h00 – 14h30', enabled: true },
        { id: 'apres_midi', label: 'Après-midi', range: '15h00 – 18h00', enabled: true },
        { id: 'soir', label: 'Fin de journée', range: '18h00 – 20h00', enabled: true },
      ],
      deliverySlots: [
        { id: 'matin', label: 'Matin', range: '09h30 – 12h00', enabled: true },
        { id: 'midi', label: 'Midi', range: '12h30 – 14h30', enabled: true },
        { id: 'apres_midi', label: 'Après-midi', range: '15h00 – 18h30', enabled: true },
        { id: 'soir', label: 'Soirée', range: '18h30 – 20h30', enabled: true },
      ],
      deliveryZones: [
        {
          id: 'zone-hassan-centre',
          name: 'Rabat Centre & Hassan',
          feeCents: 2500,
          enabled: true,
          note: 'Secteur centre-ville et Hassan',
        },
        {
          id: 'zone-agdal-hay-riad',
          name: 'Agdal & Hay Riad',
          feeCents: 3500,
          enabled: true,
          note: 'Secteurs Agdal, Aviation et Hay Riad',
        },
        {
          id: 'zone-souissi-orangers',
          name: 'Souissi & Les Orangers',
          feeCents: 4500,
          enabled: true,
          note: 'Secteurs Souissi, Ambassadeurs et Les Orangers',
        },
        {
          id: 'zone-hors-rabat',
          name: 'Hors périmètre Rabat (Salé / Témara)',
          feeCents: 0,
          enabled: false,
          note: 'Zone non desservie en Phase 1 — privilégiez le retrait boutique.',
        },
      ],
      blockedDates: [],
      promoCodes: [
        {
          code: 'DEMO10',
          label: 'Remise démonstration (-10 %)',
          percentOff: 10,
          enabled: true,
        },
      ],
    },
    reassurance: [
      {
        id: 'atelier-rabat',
        title: 'Façonné à Rabat',
        description:
          'Pâtisseries, viennoiseries, chocolats et gâteaux préparés dans le respect du savoir-faire de la Maison.',
      },
      {
        id: 'retrait-soigne',
        title: 'Créneaux dédiés',
        description:
          'Choisissez un créneau de retrait ou de livraison compatible avec la préparation de chaque création.',
      },
      {
        id: 'paiement-reception',
        title: 'Paiement à la réception',
        description:
          'Règlement exclusivement à la remise de votre commande en MAD, sans paiement en ligne.',
      },
      {
        id: 'accompagnement-mesure',
        title: 'Demandes sur mesure',
        description:
          'Un parcours dédié pour imaginer vos pièces de réception et événements à Rabat.',
      },
    ],
  },
  sections: [
    {
      id: 'hero',
      label: 'Hero éditorial',
      visible: true,
      order: 1,
      eyebrow: 'Rabat · Maison fondée depuis 1928',
      title: 'La haute pâtisserie, façonnée avec justesse depuis 1928.',
      subtitle:
        'Entremets signatures au chocolat grand cru, tartes de saison et viennoiseries au beurre fin, préparés chaque matin dans notre atelier de Rabat.',
      ctaLabel: 'Découvrir nos créations',
      ctaTo: '/e-shop',
      secondaryCtaLabel: 'Explorer les collections',
      secondaryCtaTo: '#collections',
      imageUrl: BRAND_ASSETS.tempHeroTable,
      imageAlt:
        'Table de pâtisserie artisanale présentant un entremet chocolat, une viennoiserie dorée et des fruits rouges',
      isOfficialPhoto: false,
    },
    {
      id: 'universes',
      label: 'Univers de pâtisserie',
      visible: true,
      order: 2,
      eyebrow: 'Les univers',
      title: 'Quatre expressions du goût',
      subtitle:
        'De la profondeur du cacao aux feuilletages dorés du matin, chaque registre répond à la même exigence de précision.',
    },
    {
      id: 'collections',
      label: 'Les Collections',
      visible: true,
      order: 3,
      eyebrow: 'Les Collections',
      title: 'Une carte pensée au fil des saisons',
      subtitle:
        'Parcourez nos collections publiées et sélectionnez vos pièces pour le retrait en boutique ou la livraison à Rabat.',
    },
    {
      id: 'selectedCreations',
      label: 'Créations sélectionnées',
      visible: true,
      order: 4,
      eyebrow: 'En vitrine',
      title: 'Créations sélectionnées',
      subtitle:
        'Un aperçu de nos pâtisseries, viennoiseries, chocolats et gâteaux. Cliquez sur une création pour choisir vos options.',
      ctaLabel: 'Tout voir dans l’E-Shop',
      ctaTo: '/e-shop',
    },
    {
      id: 'maisonSelection',
      label: 'La sélection de la Maison',
      visible: true,
      order: 5,
      eyebrow: 'La sélection de la Maison',
      title: 'Le Carré Noir 1928',
      subtitle:
        'Notre hommage chocolaté à la fondation de la Maison. Un montage net de biscuit cacao moelleux, ganache noire 70 % et fin glaçage satiné, signé de la plaque Le Pain Bul.',
      ctaLabel: 'Choisir les options',
      ctaTo: '/e-shop',
      imageUrl: BRAND_ASSETS.officialChocolateCenter,
      imageAlt:
        'Photographie officielle Le Pain Bul : entremet carré au chocolat noir coiffé de la plaque Le Pain Bul depuis 1928',
      isOfficialPhoto: true,
      featuredProductId: 'prod-carre-noir-1928',
    },
    {
      id: 'notreMaison',
      label: 'Notre Maison',
      visible: true,
      order: 6,
      eyebrow: 'Notre Maison',
      title: 'Un savoir-faire vivant à Rabat depuis 1928',
      subtitle:
        'Née au cœur de Rabat, la Maison Le Pain Bul perpétue une pâtisserie de précision : recettes équilibrées en sucre, gestes patiemment transmis et respect du temps de repos.',
      body: 'Chaque matin avant l’aube, les fours s’allument pour le tourage des croissants, la cuisson des fonds de tartes et le montage minute des entremets. Notre ambition demeure intacte depuis près d’un siècle : offrir une émotion franche, lisible et mémorable.',
      ctaLabel: 'Découvrir notre histoire',
      ctaTo: '/notre-maison',
      imageUrl: BRAND_ASSETS.tempAtelier,
      imageAlt:
        'Gestuelle d’atelier pâtissier lors de la finition d’un entremet au chocolat sur marbre clair',
      isOfficialPhoto: false,
    },
    {
      id: 'customCreations',
      label: 'Créations sur mesure',
      visible: true,
      order: 7,
      eyebrow: 'Sur mesure & Réceptions',
      title: 'Des pièces dessinées pour vos moments d’exception',
      subtitle:
        'Mariages, dîners privés, célébrations familiales ou réceptions d’entreprise à Rabat : notre chef pâtissier imagine avec vous l’architecture, les saveurs et les finitions de votre pièce.',
      ctaLabel: 'Initier une demande sur mesure',
      ctaTo: '/creations-sur-mesure',
      imageUrl: BRAND_ASSETS.tempCustomCake,
      imageAlt:
        'Gâteau de célébration à étages en finition ivoire et délicats rubans de chocolat blanc sur socle en travertin',
      isOfficialPhoto: false,
    },
    {
      id: 'boutiqueContact',
      label: 'Boutique & Contact',
      visible: true,
      order: 8,
      eyebrow: 'Boutique & Contact',
      title: 'Vous accueillir à Rabat',
      subtitle:
        'Retrouvez nos créations en vitrine, retirez vos commandes ou échangez avec notre équipe pour préparer un événement.',
      ctaLabel: 'Informations & itinéraire',
      ctaTo: '/boutique-contact',
      imageUrl: BRAND_ASSETS.tempBoutiqueRabat,
      imageAlt:
        'Intérieur lumineux d’une boutique de pâtisserie contemporaine aux murs de pierre claire et comptoir en travertin',
      isOfficialPhoto: false,
    },
  ],
  universes: [
    {
      id: 'univ-patisseries',
      slug: 'patisseries',
      name: 'Pâtisseries',
      tagline: 'Entremets individuels, tartes de saison et mille-feuilles montés minute',
      description:
        'Des pièces fines guidées par la franchise du chocolat noir, la fraîcheur des fruits et la légèreté des crèmes.',
      imageUrl: BRAND_ASSETS.officialChocolateFront,
      imageAlt:
        'Photographie officielle Le Pain Bul : vitrine d’entremets carrés au chocolat noir signés Le Pain Bul',
      isOfficialPhoto: true,
      collectionSlug: 'patisseries',
    },
    {
      id: 'univ-viennoiseries',
      slug: 'viennoiseries',
      name: 'Viennoiseries',
      tagline: 'Beurre fin de laiterie, feuilletage alvéolé et fournées du matin',
      description:
        'Croissants, pains au chocolat et brioches feuilletées sortis du four dès l’ouverture à Rabat.',
      imageUrl: BRAND_ASSETS.tempViennoiserie,
      imageAlt:
        'Croissants au beurre fin et brioche feuilletée caramélisée sur pierre claire et lin naturel',
      isOfficialPhoto: false,
      collectionSlug: 'viennoiseries',
    },
    {
      id: 'univ-chocolats',
      slug: 'chocolats',
      name: 'Chocolats',
      tagline: 'Coffrets de ganaches, pralinés noisette torréfiée et tablettes d’origine',
      description:
        'L’univers chocolaterie de la Maison, pensé pour offrir ou accompagner le café.',
      imageUrl: BRAND_ASSETS.tempChocolateBox,
      imageAlt:
        'Coffret ivoire de bonbons de chocolat noir et pralinés aux noisettes sur travertin',
      isOfficialPhoto: false,
      collectionSlug: 'chocolats',
    },
    {
      id: 'univ-gateaux',
      slug: 'gateaux',
      name: 'Gâteaux',
      tagline: 'Formats à partager, grandes tablées et pièces de célébration',
      description:
        'Des gâteaux de partage de 6 à 20 parts façonnés sur commande dans notre atelier de Rabat.',
      imageUrl: BRAND_ASSETS.tempSharingCake,
      imageAlt: 'Gâteau rond au chocolat noir et noisettes torréfiées à partager sur plat en grès',
      isOfficialPhoto: false,
      collectionSlug: 'gateaux',
    },
  ],
  collections: [
    {
      id: 'cat-patisseries',
      slug: 'patisseries',
      name: 'Pâtisseries',
      shortTitle: 'Pâtisseries',
      editorialLead: 'Entremets signatures, tartes fruitées et feuilletages individuels.',
      description:
        'Montées avec régularité chaque matin, nos pâtisseries associent maîtrise chocolatée, pâtes sucrées finement dorées et équilibre aromatique.',
      imageUrl: BRAND_ASSETS.officialChocolateCenter,
      imageAlt:
        'Photographie officielle Le Pain Bul : entremet signature chocolat noir avec plaque maison',
      isOfficialPhoto: true,
      accentNote: 'Photographie officielle Le Pain Bul',
      published: true,
      sortOrder: 1,
    },
    {
      id: 'cat-viennoiseries',
      slug: 'viennoiseries',
      name: 'Viennoiseries',
      shortTitle: 'Viennoiseries',
      editorialLead: 'Un tourage lent de 48 heures au beurre fin pour les matins de Rabat.',
      description:
        'Disponibles dès 08h30 en boutique, nos viennoiseries se distinguent par une croûte fine, un feuilletage net et une mie délicatement fondante.',
      imageUrl: BRAND_ASSETS.tempPainChocolat,
      imageAlt: 'Pains au chocolat feuilletés fraîchement cuits sur travertin et lin',
      isOfficialPhoto: false,
      accentNote: 'Visuel d’illustration temporaire',
      published: true,
      sortOrder: 2,
    },
    {
      id: 'cat-chocolats',
      slug: 'chocolats',
      name: 'Chocolats',
      shortTitle: 'Chocolats',
      editorialLead: 'Bonbons de ganache, pralinés à l’ancienne et tablettes grands crus.',
      description:
        'Travaillés en petites séries, nos coffrets de chocolats marient couvertures noires 70 %, noisettes torréfiées et amandes du Maroc.',
      imageUrl: BRAND_ASSETS.tempChocolateBox,
      imageAlt: 'Coffret de chocolats fins pralinés et ganaches noires',
      isOfficialPhoto: false,
      accentNote: 'Visuel d’illustration temporaire',
      published: true,
      sortOrder: 3,
    },
    {
      id: 'cat-gateaux',
      slug: 'gateaux',
      name: 'Gâteaux',
      shortTitle: 'Gâteaux',
      editorialLead: 'Nos créations déclinées en formats à partager pour vos tables et réceptions.',
      description:
        'De 6 à 20 parts, nos gâteaux de partage sont assemblés sur commande préalable afin de garantir une fraîcheur irréprochable au moment du service.',
      imageUrl: BRAND_ASSETS.tempSharingCake,
      imageAlt: 'Gâteau au chocolat noir et noisettes pour 8 convives',
      isOfficialPhoto: false,
      accentNote: 'Visuel d’illustration temporaire',
      published: true,
      sortOrder: 4,
    },
  ],
  products: [
    // ==================== 1. PÂTISSERIES (5 produits) ====================
    {
      id: 'prod-carre-noir-1928',
      slug: 'carre-noir-1928',
      title: 'Le Carré Noir 1928',
      categoryId: 'cat-patisseries',
      universeId: 'univ-patisseries',
      shortDescription:
        'Ganache chocolat noir 70 %, biscuit cacao moelleux et glaçage satiné signé Le Pain Bul.',
      description:
        'Création emblématique de la vitrine Le Pain Bul, Le Carré Noir 1928 superpose biscuit cacao léger, mousse intense au chocolat noir et glaçage noir finement lissé, coiffé de la plaque chocolat blanc de la Maison.',
      images: [
        {
          url: BRAND_ASSETS.officialChocolateCenter,
          alt: 'Photographie officielle Le Pain Bul : Le Carré Noir 1928 vue centrale',
          isOfficialPhoto: true,
        },
        {
          url: BRAND_ASSETS.officialChocolateFront,
          alt: 'Photographie officielle Le Pain Bul : alignement des Carrés Noirs 1928 en vitrine',
          isOfficialPhoto: true,
        },
      ],
      priceCents: 4800,
      optionGroups: [
        { id: 'taille', label: 'Format', values: ['Individuel', 'Duo (2 pièces)'] },
        {
          id: 'parfum',
          label: 'Intensité cacao',
          values: ['Noir 70 % Signature', 'Noir & Café torréfié'],
        },
      ],
      variants: [
        {
          id: 'cn-ind-70',
          label: 'Individuel · Noir 70 % Signature',
          options: { taille: 'Individuel', parfum: 'Noir 70 % Signature' },
          priceCents: 4800,
          available: true,
          servings: '1 personne',
        },
        {
          id: 'cn-ind-cafe',
          label: 'Individuel · Noir & Café torréfié',
          options: { taille: 'Individuel', parfum: 'Noir & Café torréfié' },
          priceCents: 5000,
          available: true,
          servings: '1 personne',
        },
        {
          id: 'cn-duo-70',
          label: 'Duo (2 pièces) · Noir 70 % Signature',
          options: { taille: 'Duo (2 pièces)', parfum: 'Noir 70 % Signature' },
          priceCents: 9200,
          available: true,
          servings: '2 personnes',
        },
        {
          id: 'cn-duo-cafe',
          label: 'Duo (2 pièces) · Noir & Café torréfié',
          options: { taille: 'Duo (2 pièces)', parfum: 'Noir & Café torréfié' },
          priceCents: 9600,
          available: false,
          unavailableReason: 'Déclinaison Duo Café momentanément suspendue à l’atelier.',
          servings: '2 personnes',
        },
      ],
      availability: 'available',
      preparationLeadHours: 0,
      preparationNote: 'Disponible le jour même selon la fournée du matin.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin', 'midi', 'apres_midi', 'soir'],
        preparationLeadHours: 0,
      },
      ingredients:
        'Chocolat de couverture noir 70 %, crème fraîche, œufs entiers, farine de blé, beurre fin, sucre de canne, poudre de cacao.',
      allergens: ['Gluten', 'Œufs', 'Lait', 'Soja', 'Traces de fruits à coque'],
      conservation: 'Conserver entre 4 °C et 6 °C. Sortir 15 minutes avant dégustation.',
      tastingNotes: ['Chocolat noir 70 %', 'Biscuit cacao', 'Glaçage satiné'],
      photoCreditNote: 'Photographie officielle de la Maison Le Pain Bul',
      published: true,
      sortOrder: 1,
      featuredOnHome: true,
      isMaisonSelection: true,
    },
    {
      id: 'prod-ecrin-cacao-feuilletine',
      slug: 'ecrin-cacao-feuilletine',
      title: 'L’Écrin Cacao & Feuilletine',
      categoryId: 'cat-patisseries',
      universeId: 'univ-patisseries',
      shortDescription:
        'Biscuit chocolat, croustillant feuilletine pralinée et crémeux noir grand cru.',
      description:
        'Présenté en coupe géométrique nette, cet entremet joue le contraste entre le croquant d’une fine feuilletine maison au praliné noisette et la rondeur d’une ganache montée au chocolat noir.',
      images: [
        {
          url: BRAND_ASSETS.officialChocolateFront,
          alt: 'Photographie officielle Le Pain Bul : L’Écrin Cacao & Feuilletine en vitrine',
          isOfficialPhoto: true,
        },
        {
          url: BRAND_ASSETS.officialChocolateCenter,
          alt: 'Photographie officielle Le Pain Bul : détail des couches chocolatées',
          isOfficialPhoto: true,
        },
      ],
      priceCents: 5200,
      variants: [
        {
          id: 'ecf-ind',
          label: 'Pièce individuelle',
          options: {},
          priceCents: 5200,
          available: true,
          servings: '1 personne',
        },
      ],
      availability: 'available',
      preparationLeadHours: 0,
      preparationNote: 'Disponible chaque jour en boutique.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin', 'midi', 'apres_midi', 'soir'],
        preparationLeadHours: 0,
      },
      ingredients:
        'Chocolat noir 66 %, praliné noisette, brisures de crêpes dentelle, crème, œufs, farine de blé, beurre.',
      allergens: ['Gluten', 'Œufs', 'Lait', 'Fruits à coque', 'Soja'],
      conservation: 'À déguster sous 48 h, conservé au frais à 4 °C.',
      tastingNotes: ['Croustillant feuilletine', 'Crémeux noir', 'Praliné noisette'],
      photoCreditNote: 'Photographie officielle de la Maison Le Pain Bul',
      published: true,
      sortOrder: 2,
      featuredOnHome: true,
    },
    {
      id: 'prod-tarte-framboise-mure',
      slug: 'tarte-framboise-mure',
      title: 'Tarte Framboise & Mûre de Saison',
      categoryId: 'cat-patisseries',
      universeId: 'univ-patisseries',
      shortDescription:
        'Pâte sucrée amande dorée, crème légère à la vanille Bourbon et baies fraîches.',
      description:
        'Un fond rectangulaire en pâte sucrée amande cuit à cœur, garni d’une crème diplomate parsemée de grains de vanille et surmonté de framboises et mûres posées à la main.',
      images: [
        {
          url: BRAND_ASSETS.tempBerryTart,
          alt: 'Tarte rectangulaire aux framboises et mûres fraîches sur pâte sucrée dorée',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 4600,
      variants: [
        {
          id: 'tfm-ind',
          label: 'Individuel',
          options: {},
          priceCents: 4600,
          available: true,
          servings: '1 personne',
        },
      ],
      availability: 'available',
      preparationLeadHours: 0,
      preparationNote: 'Montée au matin selon l’arrivage de fruits frais.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin', 'midi', 'apres_midi', 'soir'],
        preparationLeadHours: 0,
      },
      ingredients:
        'Framboises fraîches, mûres, beurre fin, poudre d’amande, farine de blé, lait entier, œufs, gousses de vanille Bourbon.',
      allergens: ['Gluten', 'Œufs', 'Lait', 'Amandes'],
      conservation: 'À déguster le jour même pour préserver le croquant du sablé.',
      tastingNotes: ['Framboises fraîches', 'Vanille Bourbon', 'Pâte sucrée amande'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 3,
      featuredOnHome: true,
    },
    {
      id: 'prod-tarte-citron-yuzu',
      slug: 'tarte-citron-yuzu-meringuee',
      title: 'Tarte Citron & Yuzu Meringuée',
      categoryId: 'cat-patisseries',
      universeId: 'univ-patisseries',
      shortDescription:
        'Crémeux citron jaune et jus de yuzu vif, meringue italienne légèrement dorée.',
      description:
        'Un équilibre tendu entre l’acidité lumineuse du citron et du yuzu et la douceur aérienne d’une meringue italienne pochée puis légèrement caramélisée au chalumeau.',
      images: [
        {
          url: BRAND_ASSETS.tempLemonTart,
          alt: 'Tarte au citron et yuzu coiffée de pointes de meringue dorée sur assiette mate',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 4400,
      optionGroups: [
        { id: 'parfum', label: 'Finition', values: ['Meringuée classique', 'Sans meringue (zestes verts)'] },
      ],
      variants: [
        {
          id: 'tcy-meringue',
          label: 'Meringuée classique',
          options: { parfum: 'Meringuée classique' },
          priceCents: 4400,
          available: true,
          servings: '1 personne',
        },
        {
          id: 'tcy-zestes',
          label: 'Sans meringue (zestes verts)',
          options: { parfum: 'Sans meringue (zestes verts)' },
          priceCents: 4200,
          available: true,
          servings: '1 personne',
        },
      ],
      availability: 'available',
      preparationLeadHours: 0,
      preparationNote: 'Disponible en boutique du mardi au dimanche.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['midi', 'apres_midi', 'soir'],
        preparationLeadHours: 0,
      },
      ingredients:
        'Jus de citron jaune, purée de yuzu, beurre fin, œufs, sucre, farine de blé, poudre d’amande.',
      allergens: ['Gluten', 'Œufs', 'Lait', 'Amandes'],
      conservation: 'À conserver au réfrigérateur et savourer dans les 24 heures.',
      tastingNotes: ['Citron jaune', 'Yuzu parfumé', 'Meringue légère'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 4,
      featuredOnHome: true,
    },
    {
      id: 'prod-millefeuille-vanille',
      slug: 'millefeuille-vanille-caramelise',
      title: 'Mille-Feuille Vanille Caramélisé',
      categoryId: 'cat-patisseries',
      universeId: 'univ-patisseries',
      shortDescription:
        'Trois feuillets de pâte feuilletée inversée caramélisée et crème légère à la vanille.',
      description:
        'Monté avec précision pour conserver toute la netteté de son feuilletage croustillant, notre mille-feuille marie la vanille de Madagascar en gousse à une note beurrée légèrement torréfiée.',
      images: [
        {
          url: BRAND_ASSETS.tempMillefeuille,
          alt: 'Mille-feuille à la vanille de Madagascar aux trois couches de feuilletage caramélisé',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 4900,
      variants: [
        {
          id: 'mfv-ind',
          label: 'Pièce individuelle',
          options: {},
          priceCents: 4900,
          available: true,
          servings: '1 personne',
        },
      ],
      availability: 'preorder',
      preparationLeadHours: 24,
      preparationNote: 'Monté minute sur précommande 24 h à l’avance pour un feuilletage parfait.',
      fulfillment: {
        modes: ['retrait_boutique'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['midi', 'apres_midi', 'soir'],
        preparationLeadHours: 24,
      },
      allergens: ['Gluten', 'Œufs', 'Lait'],
      conservation: 'À déguster idéalement dans les 4 heures suivant le retrait.',
      tastingNotes: ['Feuilletage inversé', 'Vanille de Madagascar', 'Caramélisation fine'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 5,
      featuredOnHome: false,
    },
    {
      id: 'prod-ivoire-vanille-praline',
      slug: 'ivoire-vanille-noisette',
      title: 'L’Ivoire Vanille & Noisette',
      categoryId: 'cat-patisseries',
      universeId: 'univ-patisseries',
      shortDescription:
        'Mousse vanille de Madagascar, cœur praliné noisette torréfiée et glaçage velours.',
      description:
        'Toute en douceur et en finesse, cette pièce associe une mousse infusée aux gousses de vanille, un insert fondant au praliné noisette maison et une couronne de noisettes caramélisées.',
      images: [
        {
          url: BRAND_ASSETS.tempVanillaPraline,
          alt: 'Entremet individuel vanille et praliné noisette sur assiette claire',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 5000,
      variants: [
        {
          id: 'ivn-ind',
          label: 'Individuel',
          options: {},
          priceCents: 5000,
          available: false,
          unavailableReason: 'Création temporairement indisponible cette semaine.',
          servings: '1 personne',
        },
      ],
      availability: 'unavailable',
      preparationLeadHours: 24,
      preparationNote: 'De retour prochainement dans la carte de saison.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin', 'midi', 'apres_midi', 'soir'],
        preparationLeadHours: 24,
      },
      ingredients:
        'Crème entière, gousses de vanille de Madagascar, noisettes du Piémont, chocolat blanc, biscuit amande.',
      allergens: ['Gluten', 'Œufs', 'Lait', 'Fruits à coque'],
      tastingNotes: ['Vanille de Madagascar', 'Praliné noisette', 'Noisettes caramélisées'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 6,
      featuredOnHome: true,
    },

    // ==================== 2. VIENNOISERIES (4 produits) ====================
    {
      id: 'prod-croissant-beurre-fin',
      slug: 'croissant-beurre-fin',
      title: 'Croissant au Beurre Fin',
      categoryId: 'cat-viennoiseries',
      universeId: 'univ-viennoiseries',
      shortDescription:
        'Feuilletage lent de 48 heures au beurre fin de laiterie, croûte dorée et mie alvéolée.',
      description:
        'Façonné chaque matin à l’aube dans notre atelier de Rabat, notre croissant dévoile un feuilletage net, fondant et délicatement beurré. Retrait exclusif sur les créneaux du matin.',
      images: [
        {
          url: BRAND_ASSETS.tempViennoiserie,
          alt: 'Croissants au beurre fin fraîchement sortis du four sur pierre claire',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 1600,
      variants: [
        {
          id: 'cbf-unit',
          label: 'À l’unité',
          options: {},
          priceCents: 1600,
          available: true,
          servings: '1 pièce',
        },
      ],
      availability: 'available',
      preparationLeadHours: 0,
      preparationNote: 'Fournée matinale uniquement — retrait entre 08h30 et 11h30.',
      fulfillment: {
        modes: ['retrait_boutique'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin'],
        preparationLeadHours: 0,
      },
      ingredients: 'Farine de blé de tradition, beurre fin de laiterie, lait entier, levure fraîche, sucre, sel marin.',
      allergens: ['Gluten', 'Lait', 'Œufs'],
      conservation: 'À savourer dans la matinée.',
      tastingNotes: ['Beurre fin', 'Feuilletage alvéolé', 'Cuisson matinale'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 7,
      featuredOnHome: true,
    },
    {
      id: 'prod-pain-chocolat-grand-cru',
      slug: 'pain-au-chocolat-grand-cru',
      title: 'Pain au Chocolat Grand Cru',
      categoryId: 'cat-viennoiseries',
      universeId: 'univ-viennoiseries',
      shortDescription:
        'Double barre de chocolat noir 70 % lovée dans notre pâte levée feuilletée au beurre fin.',
      description:
        'Un grand classique matinal travaillé avec la même précision que nos entremets : feuilletage aérien et deux bâtons de chocolat noir fondant à cœur.',
      images: [
        {
          url: BRAND_ASSETS.tempPainChocolat,
          alt: 'Pains au chocolat dorés et croustillants sur pierre travertin',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 1850,
      variants: [
        {
          id: 'pcgc-unit',
          label: 'À l’unité',
          options: {},
          priceCents: 1850,
          available: true,
          servings: '1 pièce',
        },
      ],
      availability: 'available',
      preparationLeadHours: 0,
      preparationNote: 'Fournée du matin en boutique (retrait 08h30 – 11h30).',
      fulfillment: {
        modes: ['retrait_boutique'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin'],
        preparationLeadHours: 0,
      },
      allergens: ['Gluten', 'Lait', 'Œufs', 'Soja'],
      tastingNotes: ['Chocolat noir 70 %', 'Feuilletage doré', 'Mie fondante'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 8,
      featuredOnHome: false,
    },
    {
      id: 'prod-brioche-feuilletee',
      slug: 'brioche-feuilletee-caramelisee',
      title: 'Brioche Feuilletée Caramélisée',
      categoryId: 'cat-viennoiseries',
      universeId: 'univ-viennoiseries',
      shortDescription:
        'Cœur tendre de brioche pur beurre enveloppé d’une croûte finement caramélisée.',
      description:
        'À la croisée du croissant et de la brioche de voyage, sa pâte feuilletée au sucre roux offre un jeu de textures irrésistible au petit-déjeuner comme au goûter.',
      images: [
        {
          url: BRAND_ASSETS.tempViennoiserie,
          alt: 'Brioche feuilletée caramélisée et croissants sur lin naturel',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 2600,
      optionGroups: [
        { id: 'parfum', label: 'Parfum', values: ['Nature Vanille', 'Fleur d’Oranger', 'Praliné Noisette'] },
      ],
      variants: [
        {
          id: 'bf-vanille',
          label: 'Nature Vanille',
          options: { parfum: 'Nature Vanille' },
          priceCents: 2600,
          available: true,
        },
        {
          id: 'bf-oranger',
          label: 'Fleur d’Oranger',
          options: { parfum: 'Fleur d’Oranger' },
          priceCents: 2800,
          available: true,
        },
        {
          id: 'bf-praline',
          label: 'Praliné Noisette',
          options: { parfum: 'Praliné Noisette' },
          priceCents: 3000,
          available: false,
          unavailableReason: 'Édition Praliné Noisette disponible uniquement le week-end.',
        },
      ],
      availability: 'available',
      preparationLeadHours: 0,
      preparationNote: 'Cuite chaque matin, disponible toute la journée.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin', 'midi', 'apres_midi'],
        preparationLeadHours: 0,
      },
      ingredients: 'Farine de blé, beurre fin, œufs fermiers, sucre roux, lait, vanille ou eau de fleur d’oranger.',
      allergens: ['Gluten', 'Œufs', 'Lait'],
      tastingNotes: ['Croûte caramélisée', 'Mie filante', 'Beurre fin'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 9,
      featuredOnHome: false,
    },
    {
      id: 'prod-coffret-matinee-rabat',
      slug: 'coffret-matinee-rabat',
      title: 'Coffret Matinée Rabat',
      categoryId: 'cat-viennoiseries',
      universeId: 'univ-viennoiseries',
      shortDescription:
        'Assortiment de croissants au beurre fin, pains au chocolat et brioches feuilletées.',
      description:
        'Préparé sur commande pour vos réunions matinales ou petits-déjeuners en famille à Rabat. Retrait ou livraison matinale exclusivement.',
      images: [
        {
          url: BRAND_ASSETS.tempPainChocolat,
          alt: 'Assortiment de viennoiseries artisanales du matin',
          isOfficialPhoto: false,
        },
        {
          url: BRAND_ASSETS.tempViennoiserie,
          alt: 'Croissants et brioche feuilletée du coffret matinée',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 11000,
      optionGroups: [
        { id: 'taille', label: 'Taille du coffret', values: ['6 pièces', '12 pièces'] },
      ],
      variants: [
        {
          id: 'cmr-6',
          label: 'Coffret 6 pièces',
          options: { taille: '6 pièces' },
          priceCents: 11000,
          available: true,
          servings: '4 à 6 personnes',
        },
        {
          id: 'cmr-12',
          label: 'Coffret 12 pièces',
          options: { taille: '12 pièces' },
          priceCents: 20500,
          available: true,
          servings: '8 à 12 personnes',
        },
      ],
      availability: 'preorder',
      preparationLeadHours: 24,
      preparationNote: 'Précommande 24 h à l’avance pour une cuisson dédiée à l’ouverture (08h30 – 11h30).',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin'],
        preparationLeadHours: 24,
      },
      allergens: ['Gluten', 'Œufs', 'Lait', 'Soja'],
      tastingNotes: ['Cuisson dédiée', 'Assortiment matin', 'Beurre fin'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 10,
      featuredOnHome: true,
    },

    // ==================== 3. CHOCOLATS (3 produits) ====================
    {
      id: 'prod-coffret-bonbons-praline',
      slug: 'coffret-bonbons-ganaches-pralines',
      title: 'Coffret Bonbons Ganaches & Pralinés',
      categoryId: 'cat-chocolats',
      universeId: 'univ-chocolats',
      shortDescription:
        'Sélection de ganaches noires d’origine et pralinés croustillants aux noisettes torréfiées.',
      description:
        'Présenté dans un écrin ivoire sobre, cet assortiment réunit les signatures chocolatières de l’atelier : ganaches infusées, pralinés amande-noisette et enrobages fins au chocolat noir 70 %.',
      images: [
        {
          url: BRAND_ASSETS.tempChocolateBox,
          alt: 'Coffret ivoire de bonbons de chocolat noir et pralinés aux éclats de noisette',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 16500,
      optionGroups: [
        { id: 'taille', label: 'Écrin', values: ['12 bonbons', '24 bonbons', '36 bonbons'] },
      ],
      variants: [
        {
          id: 'cbp-12',
          label: 'Écrin 12 bonbons',
          options: { taille: '12 bonbons' },
          priceCents: 16500,
          available: true,
        },
        {
          id: 'cbp-24',
          label: 'Écrin 24 bonbons',
          options: { taille: '24 bonbons' },
          priceCents: 31000,
          available: true,
        },
        {
          id: 'cbp-36',
          label: 'Écrin 36 bonbons',
          options: { taille: '36 bonbons' },
          priceCents: 44500,
          available: false,
          unavailableReason: 'Le grand coffret 36 bonbons est momentanément épuisé.',
        },
      ],
      availability: 'available',
      preparationLeadHours: 0,
      preparationNote: 'Disponible en boutique et à la livraison à Rabat.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin', 'midi', 'apres_midi', 'soir'],
        preparationLeadHours: 0,
      },
      ingredients:
        'Chocolat noir 70 %, chocolat au lait 40 %, noisettes torréfiées, amandes, crème fraîche, beurre de cacao.',
      allergens: ['Lait', 'Fruits à coque', 'Soja'],
      conservation: 'Conserver dans un endroit frais et sec (16 °C – 18 °C), à l’abri de la lumière.',
      tastingNotes: ['Ganache noire', 'Praliné noisette', 'Écrin cadeau'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 11,
      featuredOnHome: true,
    },
    {
      id: 'prod-tablette-noir-noisettes',
      slug: 'tablette-noir-70-noisettes',
      title: 'Tablette Noir 70 % & Noisettes Entières',
      categoryId: 'cat-chocolats',
      universeId: 'univ-chocolats',
      shortDescription:
        'Tablette moulée à la main en chocolat noir 70 % parsemée de noisettes caramélisées.',
      description:
        'Un chocolat de couverture franc aux notes boisées, généreusement ponctué de noisettes torréfiées à cœur pour une dégustation quotidienne.',
      images: [
        {
          url: BRAND_ASSETS.tempChocolateBox,
          alt: 'Chocolats noirs aux éclats de noisettes torréfiées',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 7500,
      variants: [
        {
          id: 'tnn-100g',
          label: 'Tablette 100 g',
          options: {},
          priceCents: 7500,
          available: true,
        },
      ],
      availability: 'available',
      preparationLeadHours: 0,
      preparationNote: 'Disponible immédiatement en boutique.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin', 'midi', 'apres_midi', 'soir'],
        preparationLeadHours: 0,
      },
      allergens: ['Fruits à coque', 'Soja', 'Traces de lait'],
      tastingNotes: ['Cacao 70 %', 'Noisettes entières', 'Notes grillées'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 12,
      featuredOnHome: false,
    },
    {
      id: 'prod-mendiants-amandes',
      slug: 'sachet-mendiants-fruits-secs',
      title: 'Mendiants Noir & Fruits Secs du Maroc',
      categoryId: 'cat-chocolats',
      universeId: 'univ-chocolats',
      shortDescription:
        'Palets fins de chocolat noir garnis d’amandes torréfiées, pistaches et écorces confites.',
      description:
        'Une spécialité saisonnière préparée en petites fournées avec des fruits secs sélectionnés et un chocolat noir d’origine.',
      images: [
        {
          url: BRAND_ASSETS.tempChocolateBox,
          alt: 'Sélection chocolatière artisanale aux fruits secs',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 9500,
      variants: [
        {
          id: 'maf-150g',
          label: 'Sachet 150 g',
          options: {},
          priceCents: 9500,
          available: false,
          unavailableReason: 'Production saisonnière momentanément interrompue.',
        },
      ],
      availability: 'unavailable',
      preparationLeadHours: 24,
      preparationNote: 'Actuellement indisponible — prochaine série en cours d’élaboration.',
      fulfillment: {
        modes: ['retrait_boutique'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['matin', 'midi', 'apres_midi', 'soir'],
        preparationLeadHours: 24,
      },
      allergens: ['Fruits à coque', 'Soja'],
      tastingNotes: ['Amandes grillées', 'Pistaches', 'Chocolat noir'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 13,
      featuredOnHome: false,
    },

    // ==================== 4. GÂTEAUX (3 produits -> total 16 produits !) ====================
    {
      id: 'prod-gateau-carre-noir-partage',
      slug: 'gateau-carre-noir-1928-partage',
      title: 'Le Carré Noir 1928 — Format Partage',
      categoryId: 'cat-gateaux',
      universeId: 'univ-gateaux',
      shortDescription:
        'L’entremet signature au chocolat noir 70 % décliné pour vos dîners et tablées à Rabat.',
      description:
        'Retrouvez toute la netteté aromatique du Carré Noir 1928 en grand format à partager : biscuit cacao, ganache noire profonde et finition brillante coiffée de la signature Maison.',
      images: [
        {
          url: BRAND_ASSETS.officialChocolateCenter,
          alt: 'Photographie officielle Le Pain Bul : Le Carré Noir 1928',
          isOfficialPhoto: true,
        },
        {
          url: BRAND_ASSETS.tempSharingCake,
          alt: 'Illustration de présentation en grand format de partage chocolat noisette',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 26500,
      optionGroups: [
        { id: 'taille', label: 'Format', values: ['6 parts', '8 parts', '10 parts'] },
      ],
      variants: [
        {
          id: 'gcnp-6',
          label: '6 parts',
          options: { taille: '6 parts' },
          priceCents: 26500,
          available: true,
          servings: '6 personnes',
        },
        {
          id: 'gcnp-8',
          label: '8 parts',
          options: { taille: '8 parts' },
          priceCents: 34500,
          available: true,
          servings: '8 personnes',
        },
        {
          id: 'gcnp-10',
          label: '10 parts',
          options: { taille: '10 parts' },
          priceCents: 42000,
          available: true,
          servings: '10 personnes',
        },
      ],
      availability: 'preorder',
      preparationLeadHours: 24,
      preparationNote: 'Précommande 24 h à l’avance pour un montage frais le matin du retrait.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['midi', 'apres_midi', 'soir'],
        preparationLeadHours: 24,
      },
      ingredients:
        'Chocolat noir 70 %, crème fraîche, œufs, beurre fin, farine de blé, sucre, cacao.',
      allergens: ['Gluten', 'Œufs', 'Lait', 'Soja', 'Traces de fruits à coque'],
      conservation: 'Maintenir à 4 °C. Sortir 20 minutes avant découpe.',
      tastingNotes: ['Chocolat noir 70 %', 'Format table', 'Signature 1928'],
      photoCreditNote: 'Photographie officielle Le Pain Bul (vue 1) et visuel d’illustration (vue 2)',
      published: true,
      sortOrder: 14,
      featuredOnHome: false,
    },
    {
      id: 'prod-gateau-noisette-cacao-partage',
      slug: 'entremets-noisette-cacao-partage',
      title: 'Entremets Cacao & Noisette Torréfiée',
      categoryId: 'cat-gateaux',
      universeId: 'univ-gateaux',
      shortDescription:
        'Gâteau rond à partager mêlant mousse chocolat noir, praliné coulant et noisettes du Piémont.',
      description:
        'Une pièce ronde élégante, habillée d’un glaçage miroir cacao et ceinturée de noisettes entières torréfiées. Parfait pour clore un déjeuner de famille ou un dîner à Rabat.',
      images: [
        {
          url: BRAND_ASSETS.tempSharingCake,
          alt: 'Gâteau rond au chocolat noir et couronne de noisettes torréfiées',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 29000,
      optionGroups: [
        { id: 'taille', label: 'Format', values: ['6 parts', '8 parts'] },
        { id: 'parfum', label: 'Cœur', values: ['Praliné Noisette', 'Caramel Beurre Salé'] },
      ],
      variants: [
        {
          id: 'gnc-6-pral',
          label: '6 parts · Praliné Noisette',
          options: { taille: '6 parts', parfum: 'Praliné Noisette' },
          priceCents: 29000,
          available: true,
          servings: '6 personnes',
        },
        {
          id: 'gnc-6-cara',
          label: '6 parts · Caramel Beurre Salé',
          options: { taille: '6 parts', parfum: 'Caramel Beurre Salé' },
          priceCents: 29500,
          available: true,
          servings: '6 personnes',
        },
        {
          id: 'gnc-8-pral',
          label: '8 parts · Praliné Noisette',
          options: { taille: '8 parts', parfum: 'Praliné Noisette' },
          priceCents: 37500,
          available: true,
          servings: '8 personnes',
        },
        {
          id: 'gnc-8-cara',
          label: '8 parts · Caramel Beurre Salé',
          options: { taille: '8 parts', parfum: 'Caramel Beurre Salé' },
          priceCents: 38000,
          available: false,
          unavailableReason: 'Association 8 parts Caramel Beurre Salé disponible uniquement sur devis.',
          servings: '8 personnes',
        },
      ],
      availability: 'preorder',
      preparationLeadHours: 48,
      preparationNote: 'Précommande 48 h à l’avance — retrait ou livraison l’après-midi et en soirée.',
      fulfillment: {
        modes: ['retrait_boutique', 'livraison_rabat'],
        allowedDays: OPEN_DAYS_TUE_SUN,
        allowedSlots: ['apres_midi', 'soir'],
        preparationLeadHours: 48,
      },
      ingredients:
        'Chocolat noir 68 %, noisettes du Piémont, crème entière, beurre demi-sel, œufs, biscuit noisette.',
      allergens: ['Gluten', 'Œufs', 'Lait', 'Fruits à coque', 'Soja'],
      conservation: 'Conserver au froid positif (4 °C) jusqu’au service.',
      tastingNotes: ['Glaçage miroir cacao', 'Noisettes torréfiées', 'Praliné coulant'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 15,
      featuredOnHome: true,
    },
    {
      id: 'prod-piece-celebration-ivoire',
      slug: 'piece-celebration-ivoire',
      title: 'Pièce Célébration Ivoire',
      categoryId: 'cat-gateaux',
      universeId: 'univ-gateaux',
      shortDescription:
        'Gâteau de réception à étages en finition ivoire mate et rubans de chocolat blanc.',
      description:
        'Pensée pour les dîners d’exception et célébrations familiales du week-end à Rabat, cette pièce minimaliste se décline en accord chocolat-praliné ou vanille-fruits rouges. Préparée exclusivement sur commande 72 h à l’avance pour retrait après-midi ou livraison dédiée.',
      images: [
        {
          url: BRAND_ASSETS.tempCustomCake,
          alt: 'Gâteau de célébration minimaliste ivoire à étages avec rubans de chocolat blanc',
          isOfficialPhoto: false,
        },
      ],
      priceCents: 68000,
      optionGroups: [
        { id: 'taille', label: 'Convives', values: ['12 à 15 parts', '20 à 25 parts'] },
        { id: 'parfum', label: 'Accord saveurs', values: ['Vanille & Fruits rouges', 'Chocolat Noir & Praliné'] },
      ],
      variants: [
        {
          id: 'pci-12-vf',
          label: '12 à 15 parts · Vanille & Fruits rouges',
          options: { taille: '12 à 15 parts', parfum: 'Vanille & Fruits rouges' },
          priceCents: 68000,
          available: true,
          servings: '12–15 personnes',
        },
        {
          id: 'pci-12-cp',
          label: '12 à 15 parts · Chocolat Noir & Praliné',
          options: { taille: '12 à 15 parts', parfum: 'Chocolat Noir & Praliné' },
          priceCents: 71000,
          available: true,
          servings: '12–15 personnes',
        },
        {
          id: 'pci-20-vf',
          label: '20 à 25 parts · Vanille & Fruits rouges',
          options: { taille: '20 à 25 parts', parfum: 'Vanille & Fruits rouges' },
          priceCents: 118000,
          available: true,
          servings: '20–25 personnes',
        },
        {
          id: 'pci-20-cp',
          label: '20 à 25 parts · Chocolat Noir & Praliné',
          options: { taille: '20 à 25 parts', parfum: 'Chocolat Noir & Praliné' },
          priceCents: 124000,
          available: true,
          servings: '20–25 personnes',
        },
      ],
      availability: 'preorder',
      preparationLeadHours: 72,
      preparationNote:
        'Précommande 72 h à l’avance — retrait ou livraison dédiée du vendredi au dimanche (14h30 – 20h00).',
      fulfillment: {
        modes: ['livraison_rabat', 'retrait_boutique'],
        allowedDays: WEEKEND_DAYS,
        allowedSlots: ['apres_midi', 'soir'],
        preparationLeadHours: 72,
      },
      allergens: ['Gluten', 'Œufs', 'Lait', 'Fruits à coque selon parfum'],
      conservation: 'Maintenir au frais jusqu’au service. Boîte isotherme recommandée.',
      tastingNotes: ['Finition ivoire mate', 'Rubans chocolat blanc', 'Format réception'],
      photoCreditNote: 'Visuel d’illustration temporaire (hors photographie officielle de la marque)',
      published: true,
      sortOrder: 16,
      featuredOnHome: false,
    },
  ],
  faq: [
    {
      id: 'faq-1',
      category: 'Commandes & Retrait',
      question: 'Comment s’effectue le règlement d’une commande ?',
      answer:
        'Le règlement s’effectue exclusivement à la réception de votre commande, en dirhams marocains (MAD). Aucun paiement en ligne par carte bancaire n’est demandé sur le site.',
      featuredOnHome: true,
    },
    {
      id: 'faq-2',
      category: 'Commandes & Retrait',
      question: 'Comment fonctionne le retrait en boutique à Rabat ?',
      answer:
        'Une seule boutique physique est prévue en Phase 1 au 10 Avenue Amir Moulay Abdellah, Rabat 10000. Vous sélectionnez une date et un créneau de retrait dédié (paramétrés indépendamment des horaires d’ouverture de la boutique) puis présentez votre référence lors de votre passage.',
      featuredOnHome: true,
      requiresPickup: true,
    },
    {
      id: 'faq-3',
      category: 'Livraison',
      question: 'Quelles zones de Rabat sont desservies en livraison ?',
      answer:
        'Lorsque la livraison est activée, les secteurs couverts (Rabat Centre & Hassan, Agdal & Hay Riad, Souissi & Les Orangers) ainsi que les frais associés en MAD s’affichent directement à l’étape de commande. Les zones hors périmètre restent bloquées pour préserver la qualité des pâtisseries.',
      featuredOnHome: false,
      requiresDelivery: true,
    },
    {
      id: 'faq-4',
      category: 'Commandes & Retrait',
      question: 'Pourquoi certains produits ne peuvent-ils pas être commandés ensemble ?',
      answer:
        'Chaque création obéit à son propre rythme d’atelier : certaines viennoiseries sont remises uniquement le matin, tandis que certains gâteaux sur commande sont prêts à partir de l’après-midi ou du week-end. Plusieurs articles ne peuvent être commandés ensemble que lorsqu’un mode de réception, une date et un créneau communs existent.',
      featuredOnHome: true,
    },
    {
      id: 'faq-5',
      category: 'Créations & Conservation',
      question: 'Comment conserver vos pâtisseries avant la dégustation ?',
      answer:
        'Conservez vos entremets et gâteaux au réfrigérateur entre 4 °C et 6 °C dans leur boîte d’origine, et sortez-les 15 minutes avant de servir. Les tartes aux fruits frais et les viennoiseries s’apprécient idéalement le jour même.',
      featuredOnHome: true,
    },
    {
      id: 'faq-6',
      category: 'Sur mesure',
      question: 'Une demande sur mesure s’ajoute-t-elle au panier E-Shop ?',
      answer:
        'Non. Les créations sur mesure suivent un parcours dédié entièrement séparé du panier et des commandes classiques. Après envoi de votre besoin, l’équipe échange avec vous sans devis automatique ni paiement en ligne.',
      featuredOnHome: false,
    },
    {
      id: 'faq-7',
      category: 'Boutique Rabat',
      question: 'Où se situe la boutique LE PAIN BUL et quels sont ses horaires de référence ?',
      answer:
        'La boutique unique de Phase 1 est située au 10 Avenue Amir Moulay Abdellah, Rabat 10000, Maroc. Les horaires de référence sont 06h00 – 22h30 (sous réserve de validation client). Les créneaux de commande en ligne sont gérés séparément.',
      featuredOnHome: false,
    },
  ],
  cart: [],
  customRequests: [],
  contactMessages: [],
  demoOrders: [],
};

export function createCleanDemoState(includeSampleData = false): LpbStoreState {
  const sections: HomepageSectionConfig[] = BASE_INITIAL_STATE.sections.map((s) => ({ ...s }));
  const sample = includeSampleData
    ? createSampleDemoData()
    : { demoOrders: [], customRequests: [], contactMessages: [] };

  return {
    ...BASE_INITIAL_STATE,
    updatedAt: new Date().toISOString(),
    sections,
    cmsPages: createInitialCmsPages(sections),
    mediaLibrary: INITIAL_MEDIA_LIBRARY.map((m) => ({ ...m })),
    demoOrders: sample.demoOrders,
    customRequests: sample.customRequests,
    contactMessages: sample.contactMessages,
    cart: [],
  };
}

export const INITIAL_LPB_STATE: LpbStoreState = createCleanDemoState(true);
