import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { HomepageSectionConfig, PastryCollection, Product } from '../../types/lpb';
import { useLpbStore } from '../../store/LpbStoreContext';
import {
  formatMadFromCents,
  getProductDisplayMinPriceCents,
} from '../../utils/format';
import { SmartImage } from '../shared/SmartImage';
import { AnimatedSection, LPB_EASE, RevealText } from '../motion';

interface CollectionsSectionProps {
  config: HomepageSectionConfig;
  collections: PastryCollection[];
  products: Product[];
}

export const CollectionsSection: React.FC<CollectionsSectionProps> = ({
  config,
  collections,
  products,
}) => {
  const { openProductModal } = useLpbStore();
  const prefersReduced = useReducedMotion();

  const publishedCollections = useMemo(
    () => collections.filter((c) => c.published).sort((a, b) => a.sortOrder - b.sortOrder),
    [collections]
  );

  const [activeId, setActiveId] = useState<string>(publishedCollections[0]?.id || '');

  const activeCollection =
    publishedCollections.find((c) => c.id === activeId) || publishedCollections[0];

  if (!activeCollection) return null;

  const relatedProducts = products
    .filter((p) => p.published && p.categoryId === activeCollection.id)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="border-y border-[#D8D0C5] bg-[#F4F1EA] py-16 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <AnimatedSection className="max-w-2xl">
          {config.eyebrow && (
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
              {config.eyebrow}
            </p>
          )}
          <RevealText
            as="h2"
            id="collections-heading"
            delay={0.05}
            className="mt-3 font-serif text-3xl font-normal leading-tight text-[#24211E] sm:text-4xl lg:text-[2.75rem]"
          >
            {config.title}
          </RevealText>
          {config.subtitle && (
            <p className="mt-3 text-sm leading-relaxed text-[#625A52] sm:text-[15px]">
              {config.subtitle}
            </p>
          )}
        </AnimatedSection>

        {/* Navigation interactive des collections avec indicateur glissant */}
        <div
          role="tablist"
          aria-label="Navigation des collections Le Pain Bul"
          className="mt-8 flex items-center gap-2 overflow-x-auto border-b border-[#D8D0C5] pb-3 sm:mt-10 sm:gap-3"
        >
          {publishedCollections.map((collection) => {
            const isSelected = collection.id === activeCollection.id;
            return (
              <button
                key={collection.id}
                type="button"
                role="tab"
                id={`tab-${collection.id}`}
                aria-selected={isSelected}
                aria-controls={`panel-${collection.id}`}
                onClick={() => setActiveId(collection.id)}
                className={`relative min-h-[42px] px-4 py-2 text-sm font-medium transition-colors duration-200 whitespace-nowrap shrink-0 ${
                  isSelected
                    ? 'text-[#FAF9F6]'
                    : 'text-[#625A52] hover:text-[#24211E]'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="lpb-collections-active-tab"
                    transition={{ duration: prefersReduced ? 0.01 : 0.32, ease: LPB_EASE }}
                    className="absolute inset-0 bg-[#24211E]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{collection.shortTitle}</span>
              </button>
            );
          })}
        </div>

        {/* Panneau éditorial de la collection active avec transition fluide */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCollection.id}
            id={`panel-${activeCollection.id}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeCollection.id}`}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.34, ease: LPB_EASE }}
            className="mt-8 grid grid-cols-1 items-stretch gap-8 border border-[#D8D0C5] bg-[#FFFFFF] lg:mt-10 lg:grid-cols-12 lg:gap-0"
          >
            <div className="group overflow-hidden lg:col-span-6">
              <SmartImage
                src={activeCollection.imageUrl}
                alt={activeCollection.imageAlt}
                aspectClassName="aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[460px]"
                isOfficialPhoto={activeCollection.isOfficialPhoto}
                showProvenanceCaption={!activeCollection.isOfficialPhoto}
                className="transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
            </div>

            <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-6 lg:p-12">
              <div>
                <p className="text-xs font-medium text-[#7C6035]">
                  {activeCollection.accentNote}
                </p>

                <h3 className="mt-3 font-serif text-3xl font-normal text-[#24211E] sm:text-4xl">
                  {activeCollection.name}
                </h3>

                <p className="mt-4 font-serif text-xl italic leading-snug text-[#24211E]/90">
                  {activeCollection.editorialLead}
                </p>

                <p className="mt-4 text-sm leading-relaxed text-[#625A52] sm:text-[15px]">
                  {activeCollection.description}
                </p>

                {relatedProducts.length > 0 && (
                  <div className="mt-7 border-t border-[#D8D0C5] pt-5">
                    <p className="text-xs font-medium uppercase tracking-[0.12em] text-[#7C6035]">
                      Aperçu de la collection ({relatedProducts.length} créations)
                    </p>
                    <ul className="mt-3 divide-y divide-[#D8D0C5]/60">
                      {relatedProducts.slice(0, 3).map((product) => (
                        <li key={product.id} className="py-2.5">
                          <button
                            type="button"
                            onClick={() => openProductModal(product.id)}
                            className="group flex w-full items-center justify-between gap-4 text-left text-sm text-[#24211E] hover:text-[#7C6035] transition-colors"
                          >
                            <span className="font-medium">{product.title}</span>
                            <span className="tabular-price shrink-0 text-xs font-semibold text-[#625A52] group-hover:text-[#7C6035] transition-colors">
                              {formatMadFromCents(getProductDisplayMinPriceCents(product))}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="mt-8 flex flex-wrap items-center gap-5 pt-2">
                <Link
                  to={`/e-shop?categorie=${activeCollection.slug}`}
                  className="group inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] transition-colors duration-200 hover:bg-[#7C6035] whitespace-nowrap"
                >
                  <span>Explorer la collection</span>
                  <ArrowRight
                    className="lpb-icon-nudge h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
};
