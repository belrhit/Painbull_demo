import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HomepageSectionConfig } from '../../types/lpb';
import { BRAND_ASSETS } from '../../data/initialData';
import { SmartImage } from '../shared/SmartImage';
import { AnimatedDivider, AnimatedSection, ImageReveal, RevealText } from '../motion';

interface CustomCreationsSectionProps {
  config: HomepageSectionConfig;
}

export const CustomCreationsSection: React.FC<CustomCreationsSectionProps> = ({ config }) => {
  return (
    <section
      id="creations-sur-mesure"
      aria-labelledby="custom-creations-heading"
      className="border-y border-[#D8D0C5] bg-[#F4F1EA] py-16 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-stretch gap-8 bg-[#FFFFFF] border border-[#D8D0C5] lg:grid-cols-12 lg:gap-0">
          <div className="lg:col-span-7">
            <ImageReveal direction="right" parallax parallaxAmplitude={14} className="h-full">
              <SmartImage
                src={config.imageUrl || BRAND_ASSETS.tempCustomCake}
                alt={config.imageAlt || 'Création pâtissière sur mesure pour réception à Rabat'}
                aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[480px]"
                isOfficialPhoto={config.isOfficialPhoto ?? false}
                showProvenanceCaption={!(config.isOfficialPhoto ?? false)}
              />
            </ImageReveal>
          </div>

          <AnimatedSection delay={0.08} className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-5 lg:p-12">
            {config.eyebrow && (
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                {config.eyebrow}
              </p>
            )}

            <RevealText
              as="h2"
              id="custom-creations-heading"
              delay={0.06}
              className="mt-3 font-serif text-3xl font-normal leading-[1.14] text-[#24211E] sm:text-4xl"
            >
              {config.title}
            </RevealText>

            {config.subtitle && (
              <p className="mt-4 text-sm leading-relaxed text-[#625A52] sm:text-[15px]">
                {config.subtitle}
              </p>
            )}

            <div className="mt-6">
              <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />
              <div className="pt-5 text-xs leading-relaxed text-[#625A52]">
                <p className="font-medium text-[#24211E]">Accompagnement dédié à Rabat</p>
                <p className="mt-1.5">
                  Mariages · Réceptions familiales · Dîners privés · Cadeaux & événements d’entreprise
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link
                to={config.ctaTo || '/creations-sur-mesure'}
                className="group inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] transition-colors duration-200 hover:bg-[#7C6035] whitespace-nowrap"
              >
                <span>{config.ctaLabel || 'Initier une demande sur mesure'}</span>
                <ArrowRight
                  className="lpb-icon-nudge h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
};
