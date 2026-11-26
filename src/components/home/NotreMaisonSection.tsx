import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HomepageSectionConfig } from '../../types/lpb';
import { BRAND_ASSETS } from '../../data/initialData';
import { SmartImage } from '../shared/SmartImage';
import {
  AnimatedDivider,
  AnimatedSection,
  ImageReveal,
  RevealText,
  StaggeredGrid,
  StaggeredItem,
} from '../motion';

interface NotreMaisonSectionProps {
  config: HomepageSectionConfig;
}

const HERITAGE_PILLARS = [
  {
    figure: '1928',
    label: 'Fondation à Rabat',
    detail: 'Une maison familiale attachée à l’exigence du geste pâtissier.',
  },
  {
    figure: 'Chaque matin',
    label: 'Travail d’atelier',
    detail: 'Tourages, cuissons et montages réalisés sur place avant l’ouverture.',
  },
  {
    figure: 'Justesse',
    label: 'Équilibre des saveurs',
    detail: 'Matières nobles, sucrosité maîtrisée et textures nettes.',
  },
];

export const NotreMaisonSection: React.FC<NotreMaisonSectionProps> = ({ config }) => {
  return (
    <section
      id="notre-maison"
      aria-labelledby="notre-maison-heading"
      className="bg-[#FAF9F6] py-16 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-16">
          <AnimatedSection className="flex flex-col justify-center lg:col-span-6 lg:order-1">
            {config.eyebrow && (
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                {config.eyebrow}
              </p>
            )}

            <RevealText
              as="h2"
              id="notre-maison-heading"
              delay={0.05}
              className="mt-3 font-serif text-3xl font-normal leading-[1.12] text-[#24211E] sm:text-4xl lg:text-[2.9rem]"
            >
              {config.title}
            </RevealText>

            {config.subtitle && (
              <p className="mt-5 font-serif text-xl italic leading-relaxed text-[#24211E]/90">
                {config.subtitle}
              </p>
            )}

            {config.body && (
              <p className="mt-4 max-w-[56ch] text-[15px] leading-relaxed text-[#625A52]">
                {config.body}
              </p>
            )}

            {/* Repères de la Maison séparés par filet fin qui se dessine progressivement */}
            <div className="mt-9">
              <AnimatedDivider className="h-px w-full bg-[#B89D69]/65" />
              <StaggeredGrid
                staggerDelay={0.09}
                className="mt-7 grid grid-cols-1 gap-6 sm:grid-cols-3"
              >
                {HERITAGE_PILLARS.map((pillar) => (
                  <StaggeredItem key={pillar.label}>
                    <p className="font-serif text-2xl font-medium text-[#7C6035]">
                      {pillar.figure}
                    </p>
                    <p className="mt-1 text-sm font-medium text-[#24211E]">{pillar.label}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#625A52]">{pillar.detail}</p>
                  </StaggeredItem>
                ))}
              </StaggeredGrid>
            </div>

            <div className="mt-9">
              <Link
                to={config.ctaTo || '/notre-maison'}
                className="group inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#746A60] bg-[#FFFFFF] px-6 py-3 text-sm font-medium text-[#24211E] transition-colors duration-200 hover:border-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6] whitespace-nowrap"
              >
                <span>{config.ctaLabel || 'Découvrir notre histoire'}</span>
                <ArrowRight
                  className="lpb-icon-nudge h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </AnimatedSection>

          <div className="lg:col-span-6 lg:order-2">
            <ImageReveal
              direction="left"
              parallax
              parallaxAmplitude={16}
              className="h-full border border-[#D8D0C5]"
            >
              <SmartImage
                src={config.imageUrl || BRAND_ASSETS.tempAtelier}
                alt={config.imageAlt || 'Savoir-faire pâtissier à l’atelier Le Pain Bul'}
                aspectClassName="aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[560px]"
                isOfficialPhoto={config.isOfficialPhoto ?? false}
                showProvenanceCaption={!(config.isOfficialPhoto ?? false)}
              />
            </ImageReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
