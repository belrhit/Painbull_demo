import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HomepageSectionConfig, Product } from '../../types/lpb';
import { useLpbStore } from '../../store/LpbStoreContext';
import {
  formatMadFromCents,
  getProductDisplayMinPriceCents,
  hasPriceRange,
} from '../../utils/format';
import { SmartImage } from '../shared/SmartImage';
import { AnimatedDivider, AnimatedSection, ImageReveal, RevealText } from '../motion';

interface MaisonSelectionSectionProps {
  config: HomepageSectionConfig;
  product?: Product;
}

export const MaisonSelectionSection: React.FC<MaisonSelectionSectionProps> = ({
  config,
  product,
}) => {
  const { openProductModal } = useLpbStore();

  const cover = product?.images[0];
  const minPriceCents = product ? getProductDisplayMinPriceCents(product) : 4800;

  return (
    <section
      id="selection-maison"
      aria-labelledby="maison-selection-heading"
      className="border-y border-[#D8D0C5] bg-[#FFFFFF] py-16 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Photographie officielle grand format — respect strict du cadrage 4:5 + parallaxe subtile */}
          <div className="lg:col-span-6">
            <div className="h-full border border-[#D8D0C5] bg-[#F4F1EA] p-3 sm:p-4">
              <ImageReveal direction="up" parallax parallaxAmplitude={16} className="h-full">
                <SmartImage
                  src={config.imageUrl || cover?.url || ''}
                  alt={config.imageAlt || cover?.alt || config.title}
                  aspectClassName="aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[560px]"
                  isOfficialPhoto={config.isOfficialPhoto ?? cover?.isOfficialPhoto ?? true}
                  showProvenanceCaption={!(config.isOfficialPhoto ?? true)}
                  objectPositionClassName="object-center"
                />
              </ImageReveal>
            </div>
          </div>

          {/* Contenu éditorial ouvrant la modale produit */}
          <AnimatedSection delay={0.08} className="flex flex-col justify-center lg:col-span-6">
            <div className="flex items-center gap-2.5 text-xs font-medium text-[#7C6035]">
              <span className="uppercase tracking-[0.14em]">
                {config.eyebrow || 'La sélection de la Maison'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="text-[#625A52]">Photographie officielle Le Pain Bul</span>
            </div>

            <RevealText
              as="h2"
              id="maison-selection-heading"
              delay={0.08}
              className="mt-4 font-serif text-3xl font-normal leading-[1.12] text-[#24211E] sm:text-5xl"
            >
              {config.title}
            </RevealText>

            {config.subtitle && (
              <p className="mt-5 max-w-[54ch] text-[15px] leading-relaxed text-[#625A52] sm:text-base">
                {config.subtitle}
              </p>
            )}

            {product && (
              <>
                <div className="mt-6 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#625A52]">
                  {product.tastingNotes.map((note, idx) => (
                    <React.Fragment key={note}>
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <span>{note}</span>
                    </React.Fragment>
                  ))}
                </div>

                <div className="mt-7">
                  <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />
                  <div className="py-5">
                    <p className="text-xs text-[#625A52]">
                      {hasPriceRange(product) ? 'À partir de' : 'Tarif d’exemple'}
                    </p>
                    <p className="tabular-price mt-1 text-2xl font-medium text-[#24211E]">
                      {formatMadFromCents(minPriceCents)}
                    </p>
                    <p className="mt-1 text-xs text-[#625A52]">{product.preparationNote}</p>
                  </div>
                  <AnimatedDivider delay={0.08} className="h-px w-full bg-[#D8D0C5]" />
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <button
                    type="button"
                    onClick={() => openProductModal(product.id)}
                    className="group inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#24211E] px-7 py-3.5 text-sm font-medium text-[#FAF9F6] transition-colors duration-200 hover:bg-[#7C6035] whitespace-nowrap"
                  >
                    <span>{config.ctaLabel || 'Choisir les options'}</span>
                    <ArrowRight
                      className="lpb-icon-nudge h-4 w-4"
                      strokeWidth={1.75}
                      aria-hidden="true"
                    />
                  </button>

                  <Link
                    to="/e-shop?categorie=patisseries"
                    className="lpb-link-underline inline-flex min-h-[44px] items-center text-sm font-medium text-[#24211E] hover:text-[#7C6035] whitespace-nowrap"
                  >
                    Voir toute la famille Pâtisseries
                  </Link>
                </div>
              </>
            )}
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
};
