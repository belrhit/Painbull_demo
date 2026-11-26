import React, { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, RotateCcw, Search, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useLpbStore } from '../store/LpbStoreContext';
import { ProductAvailability } from '../types/lpb';
import { getProductDisplayMinPriceCents } from '../utils/format';
import { ProductCard } from '../components/shared/ProductCard';
import { AnimatedDivider, AnimatedSection, LPB_EASE, RevealText } from '../components/motion';

type PriceRangeFilter = 'all' | 'under-50' | '50-150' | '150-350' | 'over-350';
type AvailabilityFilter = 'all' | ProductAvailability;
type SortOption = 'manual' | 'price-asc' | 'price-desc';

const PRICE_RANGES: { id: PriceRangeFilter; label: string }[] = [
  { id: 'all', label: 'Tous les prix (MAD)' },
  { id: 'under-50', label: 'Moins de 50 MAD' },
  { id: '50-150', label: '50 à 150 MAD' },
  { id: '150-350', label: '150 à 350 MAD' },
  { id: 'over-350', label: 'Plus de 350 MAD' },
];

const AVAILABILITY_FILTERS: { id: AvailabilityFilter; label: string }[] = [
  { id: 'all', label: 'Toutes disponibilités' },
  { id: 'available', label: 'Disponible' },
  { id: 'preorder', label: 'Précommande' },
  { id: 'unavailable', label: 'Indisponible' },
];

const SORT_OPTIONS: { id: SortOption; label: string }[] = [
  { id: 'manual', label: 'Tri de la Maison (manuel)' },
  { id: 'price-asc', label: 'Prix croissant' },
  { id: 'price-desc', label: 'Prix décroissant' },
];

function matchesPriceRange(priceCents: number, range: PriceRangeFilter): boolean {
  switch (range) {
    case 'under-50':
      return priceCents < 5000;
    case '50-150':
      return priceCents >= 5000 && priceCents <= 15000;
    case '150-350':
      return priceCents > 15000 && priceCents <= 35000;
    case 'over-350':
      return priceCents > 35000;
    default:
      return true;
  }
}

export const EShopPage: React.FC = () => {
  const { state, resetDemoStore } = useLpbStore();
  const [searchParams, setSearchParams] = useSearchParams();
  const prefersReduced = useReducedMotion();

  const publishedCategories = useMemo(
    () =>
      state.collections
        .filter((c) => c.published)
        .sort((a, b) => a.sortOrder - b.sortOrder),
    [state.collections]
  );

  const publishedProducts = useMemo(
    () => state.products.filter((p) => p.published),
    [state.products]
  );

  const categoryById = useMemo(
    () => new Map(publishedCategories.map((c) => [c.id, c])),
    [publishedCategories]
  );

  const rawCategorySlug =
    searchParams.get('categorie') || searchParams.get('collection') || 'all';
  const query = searchParams.get('q') || '';
  const priceRange = (searchParams.get('prix') as PriceRangeFilter) || 'all';
  const availability = (searchParams.get('dispo') as AvailabilityFilter) || 'all';
  const sort = (searchParams.get('tri') as SortOption) || 'manual';

  // Détection d'erreur de catégorie inexistante dans l'URL
  const isInvalidCategorySlug =
    rawCategorySlug !== 'all' &&
    !publishedCategories.some((c) => c.slug === rawCategorySlug);

  const activeCategory = publishedCategories.find((c) => c.slug === rawCategorySlug);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of publishedProducts) {
      counts.set(p.categoryId, (counts.get(p.categoryId) || 0) + 1);
    }
    return counts;
  }, [publishedProducts]);

  const filteredProducts = useMemo(() => {
    if (isInvalidCategorySlug) return [];

    const normalizedQuery = query.trim().toLowerCase();

    const filtered = publishedProducts.filter((product) => {
      const cat = categoryById.get(product.categoryId);
      if (!cat) return false;

      if (rawCategorySlug !== 'all' && cat.slug !== rawCategorySlug) {
        return false;
      }

      if (normalizedQuery) {
        const matchesName = product.title.toLowerCase().includes(normalizedQuery);
        const matchesDesc = product.shortDescription.toLowerCase().includes(normalizedQuery);
        if (!matchesName && !matchesDesc) return false;
      }

      if (availability !== 'all' && product.availability !== availability) {
        return false;
      }

      const displayCents = getProductDisplayMinPriceCents(product);
      if (!matchesPriceRange(displayCents, priceRange)) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'price-asc') {
        return getProductDisplayMinPriceCents(a) - getProductDisplayMinPriceCents(b);
      }
      if (sort === 'price-desc') {
        return getProductDisplayMinPriceCents(b) - getProductDisplayMinPriceCents(a);
      }
      return a.sortOrder - b.sortOrder;
    });
  }, [
    publishedProducts,
    categoryById,
    rawCategorySlug,
    isInvalidCategorySlug,
    query,
    availability,
    priceRange,
    sort,
  ]);

  const updateParam = (key: string, value: string, defaultValue = 'all') => {
    const next = new URLSearchParams(searchParams);
    if (key === 'categorie') {
      next.delete('collection');
    }
    if (!value || value === defaultValue) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const hasActiveFilters =
    rawCategorySlug !== 'all' ||
    query.trim().length > 0 ||
    priceRange !== 'all' ||
    availability !== 'all' ||
    sort !== 'manual';

  const clearAllFilters = () => {
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="bg-[#FAF9F6] py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* En-tête éditorial */}
        <AnimatedSection immediate className="pb-7 sm:pb-9">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
            <span className="font-medium tracking-[0.14em] uppercase text-[#7C6035]">
              E-Shop · Rabat
            </span>
            <span aria-hidden="true" className="text-[#D8D0C5]">
              ·
            </span>
            <span className="text-[#625A52]">
              Montants d’exemple en MAD configurables
            </span>
          </div>

          <RevealText
            as="h1"
            immediate
            delay={0.04}
            className="mt-3 font-serif text-4xl font-normal leading-tight text-[#24211E] sm:text-5xl"
          >
            {activeCategory ? activeCategory.name : 'La carte E-Shop'}
          </RevealText>

          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#625A52] sm:text-[15px]">
            {activeCategory
              ? activeCategory.description
              : 'Sélectionnez une création pour consulter ses formats, ses parfums disponibles et son délai de préparation dans la fenêtre produit.'}
          </p>
        </AnimatedSection>

        <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />

        {/* Navigation entre catégories / collections publiées avec indicateur glissant */}
        <nav
          aria-label="Catégories publiées"
          className="mt-6 flex items-center gap-2 overflow-x-auto pb-2 sm:mt-8"
        >
          <button
            type="button"
            onClick={() => updateParam('categorie', 'all')}
            aria-pressed={rawCategorySlug === 'all'}
            className={`relative min-h-[42px] border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              rawCategorySlug === 'all'
                ? 'border-[#24211E] text-[#FAF9F6]'
                : 'border-[#D8D0C5] bg-[#FFFFFF] text-[#24211E] hover:border-[#746A60]'
            }`}
          >
            {rawCategorySlug === 'all' && (
              <motion.span
                layoutId="eshop-active-category"
                transition={{ duration: prefersReduced ? 0.01 : 0.28, ease: LPB_EASE }}
                className="absolute inset-0 bg-[#24211E]"
                aria-hidden="true"
              />
            )}
            <span className="relative z-10">Toutes ({publishedProducts.length})</span>
          </button>

          {publishedCategories.map((cat) => {
            const isActive = rawCategorySlug === cat.slug;
            const count = categoryCounts.get(cat.id) || 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => updateParam('categorie', cat.slug)}
                aria-pressed={isActive}
                className={`relative min-h-[42px] border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'border-[#24211E] text-[#FAF9F6]'
                    : 'border-[#D8D0C5] bg-[#FFFFFF] text-[#24211E] hover:border-[#746A60]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="eshop-active-category"
                    transition={{ duration: prefersReduced ? 0.01 : 0.28, ease: LPB_EASE }}
                    className="absolute inset-0 bg-[#24211E]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">
                  {cat.name} ({count})
                </span>
              </button>
            );
          })}
        </nav>

        {/* Barre de recherche, filtres prix/disponibilité et tri */}
        <div className="mt-5 grid grid-cols-1 gap-3 border-y border-[#D8D0C5] py-5 md:grid-cols-12">
          {/* Recherche par nom */}
          <div className="relative md:col-span-4">
            <label htmlFor="eshop-search" className="sr-only">
              Rechercher un produit par nom
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7C6035]"
              aria-hidden="true"
            />
            <input
              id="eshop-search"
              type="search"
              value={query}
              onChange={(e) => updateParam('q', e.target.value, '')}
              placeholder="Rechercher par nom de produit…"
              className="min-h-[42px] w-full border border-[#746A60] bg-[#FFFFFF] pl-10 pr-9 text-sm text-[#24211E] placeholder:text-[#625A52]"
            />
            {query && (
              <button
                type="button"
                onClick={() => updateParam('q', '', '')}
                aria-label="Effacer la recherche"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#625A52] hover:text-[#24211E]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>

          {/* Filtre prix MAD */}
          <div className="md:col-span-3">
            <label htmlFor="eshop-price-filter" className="sr-only">
              Filtrer par tranche de prix en MAD
            </label>
            <select
              id="eshop-price-filter"
              value={priceRange}
              onChange={(e) => updateParam('prix', e.target.value)}
              className="min-h-[42px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-sm text-[#24211E]"
            >
              {PRICE_RANGES.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Filtre disponibilité */}
          <div className="md:col-span-2">
            <label htmlFor="eshop-availability-filter" className="sr-only">
              Filtrer par disponibilité
            </label>
            <select
              id="eshop-availability-filter"
              value={availability}
              onChange={(e) => updateParam('dispo', e.target.value)}
              className="min-h-[42px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-sm text-[#24211E]"
            >
              {AVAILABILITY_FILTERS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Tri */}
          <div className="md:col-span-3">
            <label htmlFor="eshop-sort" className="sr-only">
              Trier les créations
            </label>
            <select
              id="eshop-sort"
              value={sort}
              onChange={(e) => updateParam('tri', e.target.value, 'manual')}
              className="min-h-[42px] w-full border border-[#746A60] bg-[#FFFFFF] px-3 text-sm text-[#24211E]"
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Compteur de résultats + suppression des filtres */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-xs text-[#625A52]">
          <p aria-live="polite" className="tabular-price">
            <motion.strong
              key={filteredProducts.length}
              initial={prefersReduced ? false : { opacity: 0.45, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: LPB_EASE }}
              className="inline-block font-semibold text-[#24211E]"
            >
              {filteredProducts.length}
            </motion.strong>{' '}
            résultat{filteredProducts.length > 1 ? 's' : ''} sur {publishedProducts.length} créations
            publiées
          </p>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={clearAllFilters}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-medium text-[#7C6035] underline underline-offset-4 hover:text-[#24211E] transition-colors"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Supprimer les filtres</span>
            </button>
          )}
        </div>

        {/* État d'erreur : catégorie invalide ou catalogue vide dans le store */}
        {publishedProducts.length === 0 ? (
          <motion.div
            role="alert"
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: LPB_EASE }}
            className="mt-10 border border-[#B89D69] bg-[#FFFFFF] p-8 text-center sm:p-12"
          >
            <AlertCircle className="mx-auto h-6 w-6 text-[#7C6035]" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-2xl text-[#24211E]">
              Impossible de charger le catalogue publié
            </h2>
            <p className="mt-2 text-sm text-[#625A52]">
              Aucun produit publié n’est actuellement présent dans les données locales.
            </p>
            <button
              type="button"
              onClick={resetDemoStore}
              className="mt-6 inline-flex min-h-[44px] items-center bg-[#24211E] px-6 py-2.5 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
            >
              Restaurer le catalogue de démonstration
            </button>
          </motion.div>
        ) : isInvalidCategorySlug ? (
          <motion.div
            role="alert"
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: LPB_EASE }}
            className="mt-10 border border-[#B89D69] bg-[#FFFFFF] p-8 text-center sm:p-12"
          >
            <AlertCircle className="mx-auto h-6 w-6 text-[#7C6035]" aria-hidden="true" />
            <h2 className="mt-3 font-serif text-2xl text-[#24211E]">
              Catégorie introuvable ou non publiée
            </h2>
            <p className="mt-2 text-sm text-[#625A52]">
              La catégorie « {rawCategorySlug} » ne correspond à aucune famille publiée du
              catalogue LE PAIN BUL.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-6 inline-flex min-h-[44px] items-center bg-[#24211E] px-6 py-2.5 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
            >
              Afficher tout le catalogue
            </button>
          </motion.div>
        ) : filteredProducts.length === 0 ? (
          /* État vide de recherche / filtres */
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: LPB_EASE }}
            className="mt-10 border border-[#D8D0C5] bg-[#FFFFFF] p-10 text-center sm:p-14"
          >
            <h2 className="font-serif text-3xl font-normal text-[#24211E]">
              Aucune création ne correspond à votre sélection
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-sm text-[#625A52]">
              Essayez un autre mot-clé, élargissez la tranche de prix en MAD ou affichez toutes
              les disponibilités.
            </p>
            <button
              type="button"
              onClick={clearAllFilters}
              className="mt-6 inline-flex min-h-[44px] items-center border border-[#746A60] bg-[#FAF9F6] px-6 py-2.5 text-sm font-medium text-[#24211E] hover:border-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6] transition-colors"
            >
              Supprimer tous les filtres
            </button>
          </motion.div>
        ) : (
          /* Grille catalogue stricte :
             - 320 à 389 px : 1 colonne
             - 390 à 767 px : 2 colonnes
             - 768 à 991 px : 3 colonnes
             - >= 992 px (dont 1024 px et 1440 px) : 4 colonnes */
          <div className="mt-8 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 sm:gap-5 min-[768px]:grid-cols-3 min-[992px]:grid-cols-4 lg:gap-6">
            {filteredProducts.map((product, index) => (
              <motion.div
                key={product.id}
                layout={prefersReduced ? false : 'position'}
                initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.42,
                  delay: Math.min(index, 7) * 0.035,
                  ease: LPB_EASE,
                  layout: { duration: 0.32, ease: LPB_EASE },
                }}
                className="flex h-full flex-col"
              >
                <ProductCard
                  product={product}
                  categoryName={categoryById.get(product.categoryId)?.name}
                />
              </motion.div>
            ))}
          </div>
        )}

        {/* Note sur les tarifs fictifs de démonstration & passerelle sur mesure */}
        <AnimatedSection
          delay={0.08}
          className="mt-16 flex flex-col items-start justify-between gap-6 border border-[#D8D0C5] bg-[#F4F1EA] p-6 sm:p-10 md:flex-row md:items-center"
        >
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#7C6035]">
              Pièces d’exception & réceptions
            </p>
            <h2 className="mt-2 font-serif text-2xl text-[#24211E] sm:text-3xl">
              Vous préparez un mariage, un dîner ou un événement à Rabat ?
            </h2>
            <p className="mt-2 text-xs text-[#625A52]">
              Les noms non confirmés et les montants en MAD présentés dans ce catalogue sont des
              exemples configurables propres à la démonstration.
            </p>
          </div>
          <Link
            to="/creations-sur-mesure"
            className="inline-flex min-h-[46px] items-center justify-center bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors whitespace-nowrap shrink-0"
          >
            Demander un devis sur mesure
          </Link>
        </AnimatedSection>
      </div>
    </div>
  );
};
