import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { HomepageSectionConfig, PastryUniverse } from '../../types/lpb';
import { SmartImage } from '../shared/SmartImage';
import {
  AnimatedDivider,
  AnimatedSection,
  ImageReveal,
  RevealText,
  StaggeredGrid,
  StaggeredItem,
} from '../motion';

interface UniversesSectionProps {
  config: HomepageSectionConfig;
  universes: PastryUniverse[];
}

export const UniversesSection: React.FC<UniversesSectionProps> = ({ config, universes }) => {
  return (
    <section
      id="univers"
      aria-labelledby="universes-heading"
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
              id="universes-heading"
              delay={0.05}
              className="mt-3 font-serif text-3xl font-normal leading-tight text-[#24211E] sm:text-4xl lg:text-[2.75rem]"
            >
              {config.title}
            </RevealText>
          </div>
          {config.subtitle && (
            <p className="max-w-md text-sm leading-relaxed text-[#625A52] sm:text-[15px]">
              {config.subtitle}
            </p>
          )}
        </AnimatedSection>

        <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />

        <StaggeredGrid
          staggerDelay={0.08}
          className="mt-10 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-7"
        >
          {universes.map((universe, index) => (
            <StaggeredItem
              key={universe.id}
              className={index % 2 === 1 ? 'lg:mt-8' : ''}
            >
              <Link
                to={`/e-shop?categorie=${universe.collectionSlug}`}
                className="group flex flex-col focus-visible:outline-none"
              >
                <ImageReveal
                  delay={index * 0.05}
                  className="border border-[#D8D0C5]/80 bg-[#FFFFFF] transition-colors duration-300 group-hover:border-[#B89D69]"
                >
                  <SmartImage
                    src={universe.imageUrl}
                    alt={universe.imageAlt}
                    aspectClassName="aspect-[4/5]"
                    isOfficialPhoto={universe.isOfficialPhoto}
                    showProvenanceCaption={!universe.isOfficialPhoto}
                    className="transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </ImageReveal>

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#7C6035]">
                      <span className="tabular-price font-medium">0{index + 1}</span>
                      {universe.isOfficialPhoto && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#625A52]">Photo Maison</span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1.5 font-serif text-2xl font-normal text-[#24211E] transition-colors duration-200 group-hover:text-[#7C6035]">
                      {universe.name}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#625A52]">
                      {universe.tagline}
                    </p>
                  </div>

                  <ArrowUpRight
                    className="mt-1 h-4 w-4 shrink-0 text-[#B89D69] transition-transform duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#24211E]"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </StaggeredItem>
          ))}
        </StaggeredGrid>
      </div>
    </section>
  );
};
