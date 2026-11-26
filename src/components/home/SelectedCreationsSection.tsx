import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HomepageSectionConfig, PastryCollection, Product } from '../../types/lpb';
import { ProductCard } from '../shared/ProductCard';
import {
  AnimatedDivider,
  AnimatedSection,
  RevealText,
  StaggeredGrid,
  StaggeredItem,
} from '../motion';

interface SelectedCreationsSectionProps {
  config: HomepageSectionConfig;
  products: Product[];
  collections: PastryCollection[];
}

export const SelectedCreationsSection: React.FC<SelectedCreationsSectionProps> = ({
  config,
  products,
  collections,
}) => {
  const featured = products
    .filter((p) => p.published && p.featuredOnHome)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 8);
  const categoryMap = new Map(collections.map((c) => [c.id, c.name]));

  return (
    <section
      id="creations-selectionnees"
      aria-labelledby="selected-creations-heading"
      className="bg-[#FAF9F6] py-16 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <AnimatedSection className="flex flex-col justify-between gap-6 pb-8 md:flex-row md:items-end">
          <div className="max-w-2xl">
            {config.eyebrow && (
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                {config.eyebrow}
              </p>
            )}
            <RevealText
              as="h2"
              id="selected-creations-heading"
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
          </div>

          <Link
            to={config.ctaTo || '/e-shop'}
            className="group lpb-link-underline inline-flex min-h-[44px] items-center gap-2 self-start text-sm font-medium text-[#24211E] transition-colors hover:text-[#7C6035] md:self-end whitespace-nowrap"
          >
            <span>{config.ctaLabel || 'Tout voir dans l’E-Shop'}</span>
            <ArrowRight className="lpb-icon-nudge h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          </Link>
        </AnimatedSection>

        <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />

        {/* Grille conforme au Design System : 1 / 2 / 3 / 4 colonnes dès 992 px */}
        <StaggeredGrid
          staggerDelay={0.055}
          className="mt-10 grid grid-cols-1 gap-4 min-[390px]:grid-cols-2 sm:gap-5 min-[768px]:grid-cols-3 min-[992px]:grid-cols-4 lg:mt-12 lg:gap-6"
        >
          {featured.map((product) => (
            <StaggeredItem key={product.id} className="h-full">
              <ProductCard
                product={product}
                categoryName={categoryMap.get(product.categoryId)}
              />
            </StaggeredItem>
          ))}
        </StaggeredGrid>
      </div>
    </section>
  );
};
