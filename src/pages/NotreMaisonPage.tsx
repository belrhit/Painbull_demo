import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { BRAND_ASSETS } from '../data/initialData';
import { useLpbStore } from '../store/LpbStoreContext';
import { useCmsPage } from '../hooks/useCmsPage';
import { SmartImage } from '../components/shared/SmartImage';
import { CmsSectionBlock } from '../types/lpb';
import {
  AnimatedDivider,
  AnimatedSection,
  ImageReveal,
  RevealText,
  StaggeredGrid,
  StaggeredItem,
} from '../components/motion';

const SAVOIR_FAIRE_PILLARS = [
  {
    index: '01',
    title: 'Ancrage à Rabat depuis 1928',
    description:
      'La Maison LE PAIN BUL perpétue à Rabat une tradition pâtissière attachée à la constance, à la clarté des goûts et au soin porté à chaque vitrine.',
  },
  {
    index: '02',
    title: 'Justesse des matières premières',
    description:
      'Chocolat noir franc, beurre de tourage, fruits sélectionnés à maturité et vanille infusée : chaque création met en avant la netteté des saveurs sans surcharge.',
  },
  {
    index: '03',
    title: 'Précision du geste quotidien',
    description:
      'Du feuilletage du matin au montage des entremets et des pièces de réception, la régularité des températures, des temps de repos et des découpes guide l’atelier.',
  },
];

export const NotreMaisonPage: React.FC = () => {
  const { state } = useLpbStore();
  const { boutique } = state.settings;
  const { orderedVisibleSections } = useCmsPage('notre-maison');

  const renderBlock = (block: CmsSectionBlock) => {
    switch (block.id) {
      case 'nm-intro':
        return (
          <div key={block.id} className="max-w-3xl">
            {block.eyebrow && (
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                {block.eyebrow}
              </p>
            )}
            <RevealText
              as="h1"
              immediate
              className="mt-3 font-serif text-4xl font-normal leading-tight text-[#24211E] sm:text-5xl lg:text-[3.5rem]"
            >
              {block.title}
            </RevealText>
            {block.subtitle && (
              <p className="mt-5 text-base leading-relaxed text-[#625A52]">{block.subtitle}</p>
            )}
          </div>
        );

      case 'nm-gallery':
        return (
          <div key={block.id} className="mt-12 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <ImageReveal
              parallax
              direction="left"
              className="lg:col-span-7 border border-[#D8D0C5] bg-[#FFFFFF] p-3"
            >
              <SmartImage
                src={block.imageUrl || BRAND_ASSETS.officialChocolateCenter}
                alt={
                  block.imageAlt ||
                  'Photographie officielle Le Pain Bul : entremet carré chocolat noir avec plaque maison'
                }
                aspectClassName="aspect-[4/5]"
                isOfficialPhoto={block.isOfficialPhoto ?? true}
              />
              {block.subtitle && (
                <p className="mt-2.5 text-xs text-[#625A52]">{block.subtitle}</p>
              )}
            </ImageReveal>

            <div className="lg:col-span-5 flex flex-col justify-between gap-8">
              <ImageReveal
                delay={0.1}
                direction="right"
                className="border border-[#D8D0C5] bg-[#FFFFFF] p-3"
              >
                <SmartImage
                  src={BRAND_ASSETS.officialChocolateFront}
                  alt="Photographie officielle Le Pain Bul : alignement d’entremets chocolat noir"
                  aspectClassName="aspect-[4/3]"
                  isOfficialPhoto
                />
                <p className="mt-2.5 text-xs text-[#625A52]">
                  Photographie officielle LE PAIN BUL — Finition glaçage noir et plaque signature.
                </p>
              </ImageReveal>

              <ImageReveal
                delay={0.18}
                direction="up"
                className="border border-[#D8D0C5] bg-[#FFFFFF] p-3"
              >
                <SmartImage
                  src={BRAND_ASSETS.tempAtelier}
                  alt="Travail de précision sur un entremet à l’atelier"
                  aspectClassName="aspect-[4/3]"
                  isOfficialPhoto={false}
                  showProvenanceCaption
                />
              </ImageReveal>
            </div>
          </div>
        );

      case 'nm-pillars':
        return (
          <section
            key={block.id}
            aria-labelledby="savoir-faire-heading"
            className="mt-16 pt-14 lg:mt-20 lg:pt-16"
          >
            <AnimatedDivider className="mb-14 lg:mb-16" />
            <AnimatedSection className="max-w-2xl">
              {block.eyebrow && (
                <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                  {block.eyebrow}
                </p>
              )}
              <RevealText
                as="h2"
                id="savoir-faire-heading"
                className="mt-2.5 font-serif text-3xl font-normal text-[#24211E] sm:text-4xl"
              >
                {block.title}
              </RevealText>
              {block.subtitle && (
                <p className="mt-3 text-sm leading-relaxed text-[#625A52]">{block.subtitle}</p>
              )}
            </AnimatedSection>

            <StaggeredGrid className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
              {SAVOIR_FAIRE_PILLARS.map((pillar) => (
                <StaggeredItem key={pillar.index} className="border-t border-[#D8D0C5] pt-5">
                  <p className="tabular-price text-xs font-medium text-[#7C6035]">{pillar.index}</p>
                  <h3 className="mt-2.5 font-serif text-2xl font-normal text-[#24211E]">
                    {pillar.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[#625A52]">
                    {pillar.description}
                  </p>
                </StaggeredItem>
              ))}
            </StaggeredGrid>
          </section>
        );

      case 'nm-boutique-banner':
        return (
          <AnimatedSection
            as="section"
            key={block.id}
            className="mt-16 border border-[#D8D0C5] bg-[#F4F1EA] p-6 sm:p-10 lg:mt-20"
          >
            <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
              <div className="lg:col-span-7">
                {block.eyebrow && (
                  <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                    {block.eyebrow}
                  </p>
                )}
                <h2 className="mt-2 font-serif text-3xl font-normal text-[#24211E]">
                  {block.title || `${boutique.addressLine1}, ${boutique.addressLine2}`}
                </h2>
                {block.subtitle && (
                  <p className="mt-3 text-sm leading-relaxed text-[#625A52]">{block.subtitle}</p>
                )}
              </div>
              <div className="lg:col-span-5 flex flex-wrap items-center gap-4 lg:justify-end">
                <Link
                  to={block.ctaTo || '/e-shop'}
                  className="lpb-icon-nudge inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#7C6035]"
                >
                  <span>{block.ctaLabel || 'Découvrir l’E-Shop'}</span>
                  <ArrowRight className="lpb-nudge-target h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </Link>
                <Link
                  to="/boutique-contact"
                  className="inline-flex min-h-[46px] items-center justify-center border border-[#746A60] bg-[#FFFFFF] px-5 py-3 text-sm font-medium text-[#24211E] transition-colors hover:border-[#24211E]"
                >
                  Informations boutique
                </Link>
              </div>
            </div>
          </AnimatedSection>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-[#FAF9F6] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {orderedVisibleSections.map(renderBlock)}
      </div>
    </div>
  );
};
