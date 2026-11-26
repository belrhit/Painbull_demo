import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search, X } from 'lucide-react';
import { useLpbStore } from '../../store/LpbStoreContext';
import {
  formatMadFromCents,
  getAvailabilityLabel,
  getProductDisplayMinPriceCents,
} from '../../utils/format';
import { AnimatedModal } from '../motion';

export const SearchOverlay: React.FC = () => {
  const { state, isSearchOpen, setSearchOpen, openProductModal } = useLpbStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isSearchOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(timer);
    };
  }, [isSearchOpen, setSearchOpen]);

  const normalized = query.trim().toLowerCase();

  const publishedProducts = useMemo(
    () => state.products.filter((p) => p.published),
    [state.products]
  );

  const publishedCollections = useMemo(
    () => state.collections.filter((c) => c.published).sort((a, b) => a.sortOrder - b.sortOrder),
    [state.collections]
  );

  const matchingProducts = useMemo(() => {
    if (!normalized) return publishedProducts.slice(0, 6);
    return publishedProducts.filter(
      (p) =>
        p.title.toLowerCase().includes(normalized) ||
        p.shortDescription.toLowerCase().includes(normalized) ||
        p.tastingNotes.some((n) => n.toLowerCase().includes(normalized))
    );
  }, [publishedProducts, normalized]);

  const matchingCollections = useMemo(() => {
    if (!normalized) return publishedCollections;
    return publishedCollections.filter(
      (c) =>
        c.name.toLowerCase().includes(normalized) ||
        c.editorialLead.toLowerCase().includes(normalized)
    );
  }, [publishedCollections, normalized]);

  return (
    <AnimatedModal
      open={isSearchOpen}
      onClose={() => setSearchOpen(false)}
      variant="top-sheet"
      ariaLabel="Rechercher sur LE PAIN BUL"
      panelClassName="relative mx-auto mt-0 w-full max-w-[940px] border-b border-[#D8D0C5] bg-[#FAF9F6] shadow-2xl sm:mt-10 sm:border"
    >
      <div className="flex items-center gap-3 border-b border-[#D8D0C5] px-5 py-4 sm:px-8">
        <Search className="h-5 w-5 shrink-0 text-[#7C6035]" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Rechercher par nom : Carré Noir, croissant, tarte citron, coffret…"
          aria-label="Terme de recherche"
          className="w-full bg-transparent text-base text-[#24211E] placeholder:text-[#625A52] focus:outline-none"
        />
        <button
          type="button"
          onClick={() => setSearchOpen(false)}
          className="inline-flex h-10 w-10 items-center justify-center text-[#24211E] hover:text-[#7C6035] transition-colors"
          aria-label="Fermer la recherche"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="max-h-[75vh] overflow-y-auto px-5 py-6 sm:px-8 sm:py-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Catégories publiées */}
          <div className="md:col-span-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
              Catégories publiées
            </p>
            <ul className="mt-3 space-y-2">
              {matchingCollections.map((col) => (
                <li key={col.id}>
                  <Link
                    to={`/e-shop?categorie=${col.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="group flex items-center justify-between py-1.5 text-sm text-[#24211E] hover:text-[#7C6035] transition-colors"
                  >
                    <span>{col.name}</span>
                    <ArrowRight
                      className="lpb-icon-nudge h-3.5 w-3.5 text-[#B89D69]"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Résultats créations -> ouvrent la modale produit */}
          <div className="md:col-span-8">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                {normalized
                  ? `Créations trouvées (${matchingProducts.length})`
                  : 'Suggestions de la Maison'}
              </p>
              <Link
                to={normalized ? `/e-shop?q=${encodeURIComponent(query.trim())}` : '/e-shop'}
                onClick={() => setSearchOpen(false)}
                className="lpb-link-underline text-xs font-medium text-[#7C6035] hover:text-[#24211E]"
              >
                Ouvrir l’E-Shop
              </Link>
            </div>

            {matchingProducts.length === 0 ? (
              <div className="mt-4 border border-[#D8D0C5] bg-[#FFFFFF] p-6 text-sm text-[#625A52]">
                Aucune création ne correspond à « {query} ». Essayez un mot-clé comme
                chocolat, framboise, citron, croissant ou gâteau.
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {matchingProducts.slice(0, 6).map((product) => {
                  const thumb = product.images[0];
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => openProductModal(product.id)}
                      className="group flex items-center gap-3.5 border border-[#D8D0C5]/80 bg-[#FFFFFF] p-2.5 text-left hover:border-[#B89D69] transition-all duration-200"
                    >
                      <div className="h-20 w-16 shrink-0 overflow-hidden bg-[#F4F1EA]">
                        <img
                          src={thumb?.url || ''}
                          alt={thumb?.alt || product.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#24211E] group-hover:text-[#7C6035] transition-colors">
                          {product.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-[#625A52]">
                          {product.shortDescription}
                        </p>
                        <p className="mt-1 flex items-center gap-2 text-xs">
                          <span className="tabular-price font-semibold text-[#7C6035]">
                            {formatMadFromCents(getProductDisplayMinPriceCents(product))}
                          </span>
                          {product.availability !== 'available' && (
                            <span className="text-[11px] text-[#625A52]">
                              · {getAvailabilityLabel(product.availability)}
                            </span>
                          )}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </AnimatedModal>
  );
};
