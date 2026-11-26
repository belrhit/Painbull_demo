import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Product } from '../../types/lpb';
import { useLpbStore } from '../../store/LpbStoreContext';
import {
  formatMadFromCents,
  getAvailabilityLabel,
  getProductDisplayMinPriceCents,
  hasPriceRange,
  isProductConfigurable,
} from '../../utils/format';
import { SmartImage } from './SmartImage';
import { LPB_EASE } from '../motion';

interface ProductCardProps {
  product: Product;
  categoryName?: string;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, categoryName }) => {
  const { openProductModal } = useLpbStore();
  const prefersReduced = useReducedMotion();

  const configurable = isProductConfigurable(product);
  const minPriceCents = getProductDisplayMinPriceCents(product);
  const range = hasPriceRange(product);
  const isUnavailable = product.availability === 'unavailable';
  const coverImage = product.images[0];

  const ctaLabel = isUnavailable
    ? 'Voir le produit'
    : configurable
      ? 'Choisir les options'
      : 'Voir le produit';

  const handleOpen = () => {
    openProductModal(product.id);
  };

  return (
    <article
      className={`group flex h-full flex-col border bg-[#FFFFFF] transition-[border-color,box-shadow,transform] duration-300 ease-out ${
        isUnavailable
          ? 'border-[#D8D0C5]/75 bg-[#FAF9F6]'
          : 'border-[#D8D0C5]/85 hover:-translate-y-0.5 hover:border-[#B89D69] hover:shadow-[0_14px_32px_-24px_rgba(36,33,30,0.35)]'
      }`}
    >
      {/* Image exact ratio 4:5 — ouvre la modale produit */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label={`Ouvrir la fiche de ${product.title}`}
        className="block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#234F77]"
      >
        <SmartImage
          src={coverImage?.url || ''}
          alt={coverImage?.alt || product.title}
          aspectClassName="aspect-[4/5]"
          isOfficialPhoto={coverImage?.isOfficialPhoto}
          showProvenanceCaption={!coverImage?.isOfficialPhoto}
          className={`transition-transform duration-700 ease-out ${
            isUnavailable ? 'opacity-70 grayscale-[20%]' : 'group-hover:scale-[1.04]'
          }`}
        />
      </button>

      {/* Corps de carte de hauteur uniforme : titre sur 2 lignes, prix et CTA alignés */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] leading-snug">
            <span className="font-medium text-[#7C6035]">
              {categoryName || 'Création Maison'}
            </span>
            {product.availability !== 'available' && (
              <motion.span
                key={product.availability}
                initial={prefersReduced ? false : { opacity: 0.4 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
                className="text-[#625A52]"
              >
                {getAvailabilityLabel(product.availability)}
              </motion.span>
            )}
          </div>

          <h3 className="mt-2 min-h-[2.75rem] font-sans text-[15px] font-medium leading-[1.35] text-[#24211E] line-clamp-2 sm:text-[16px]">
            <button
              type="button"
              onClick={handleOpen}
              className="text-left hover:text-[#7C6035] transition-colors duration-200"
            >
              {product.title}
            </button>
          </h3>

          <p className="mt-1.5 text-xs leading-relaxed text-[#625A52] line-clamp-2 min-h-[2.25rem]">
            {product.shortDescription}
          </p>
        </div>

        {/* Pied de carte aligné : prix en MAD + bouton d'ouverture de modale uniquement */}
        <div className="mt-4 flex flex-col gap-3 border-t border-[#D8D0C5]/70 pt-3.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] text-[#625A52]">
              {range ? 'À partir de' : product.variants[0]?.servings || 'Pièce'}
            </span>
            <motion.p
              key={minPriceCents}
              initial={prefersReduced ? false : { opacity: 0.5, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: LPB_EASE }}
              className="tabular-price text-[15px] font-semibold text-[#24211E]"
            >
              {formatMadFromCents(minPriceCents)}
            </motion.p>
          </div>

          <button
            type="button"
            onClick={handleOpen}
            className={`inline-flex min-h-[40px] w-full items-center justify-center border px-3 py-2 text-xs font-medium tracking-wide transition-all duration-200 whitespace-nowrap ${
              isUnavailable
                ? 'border-[#D8D0C5] bg-[#F4F1EA] text-[#625A52] hover:border-[#746A60] hover:text-[#24211E]'
                : 'border-[#746A60] bg-[#FFFFFF] text-[#24211E] hover:border-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6]'
            }`}
          >
            {ctaLabel}
          </button>
        </div>
      </div>
    </article>
  );
};
