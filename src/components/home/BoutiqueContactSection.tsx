import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { DemoSettings, FaqItem, HomepageSectionConfig } from '../../types/lpb';
import { BRAND_ASSETS } from '../../data/initialData';
import { SmartImage } from '../shared/SmartImage';
import {
  AnimatedDivider,
  AnimatedSection,
  ImageReveal,
  LPB_EASE,
  RevealText,
  StaggeredGrid,
  StaggeredItem,
} from '../motion';

interface BoutiqueContactSectionProps {
  config: HomepageSectionConfig;
  settings: DemoSettings;
  faqItems: FaqItem[];
}

export const BoutiqueContactSection: React.FC<BoutiqueContactSectionProps> = ({
  config,
  settings,
  faqItems,
}) => {
  const prefersReduced = useReducedMotion();
  const homeFaq = faqItems
    .filter((item) => {
      if (!item.featuredOnHome) return false;
      if (item.requiresDelivery && !settings.fulfillment.deliveryEnabled) return false;
      if (item.requiresPickup && !settings.fulfillment.pickupEnabled) return false;
      return true;
    })
    .slice(0, 4);
  const [openFaqId, setOpenFaqId] = useState<string | null>(homeFaq[0]?.id ?? null);

  const { boutique, reassurance } = settings;

  return (
    <section
      id="boutique-contact"
      aria-labelledby="boutique-contact-heading"
      className="bg-[#FAF9F6] py-16 sm:py-20 lg:py-28"
    >
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* Partie 1 : Présentation de l'adresse à Rabat */}
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <ImageReveal
              direction="up"
              parallax
              parallaxAmplitude={14}
              className="h-full border border-[#D8D0C5]"
            >
              <SmartImage
                src={config.imageUrl || BRAND_ASSETS.tempBoutiqueRabat}
                alt={config.imageAlt || 'Boutique Le Pain Bul à Rabat'}
                aspectClassName="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[420px]"
                isOfficialPhoto={config.isOfficialPhoto ?? false}
                showProvenanceCaption={!(config.isOfficialPhoto ?? false)}
              />
            </ImageReveal>
          </div>

          <AnimatedSection delay={0.08} className="flex flex-col justify-center lg:col-span-6">
            {config.eyebrow && (
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                {config.eyebrow}
              </p>
            )}

            <RevealText
              as="h2"
              id="boutique-contact-heading"
              delay={0.05}
              className="mt-3 font-serif text-3xl font-normal leading-tight text-[#24211E] sm:text-4xl lg:text-[2.75rem]"
            >
              {config.title}
            </RevealText>

            {config.subtitle && (
              <p className="mt-4 max-w-[54ch] text-sm leading-relaxed text-[#625A52] sm:text-[15px]">
                {config.subtitle}
              </p>
            )}

            <div className="mt-7">
              <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />
              <div className="grid grid-cols-1 gap-6 py-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                    Adresse
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#24211E]">{boutique.title}</p>
                  <p className="mt-1 text-sm text-[#625A52]">{boutique.addressLine1}</p>
                  <p className="text-sm text-[#625A52]">{boutique.addressLine2}</p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                    Horaires & Contact
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#24211E]">{boutique.hoursPrimary}</p>
                  <p className="mt-0.5 text-xs italic text-[#7C6035]">
                    {boutique.hoursValidationNote}
                  </p>
                  <p className="mt-1 text-xs text-[#625A52]">{boutique.hoursSecondary}</p>
                  <p className="mt-2 text-sm text-[#24211E]">
                    <a
                      href={`tel:${boutique.phone.replace(/\s+/g, '')}`}
                      className="lpb-link-underline hover:text-[#7C6035] transition-colors"
                    >
                      {boutique.phone}
                    </a>
                  </p>
                </div>
              </div>
              <AnimatedDivider delay={0.08} className="h-px w-full bg-[#D8D0C5]" />
            </div>

            <div className="mt-7 flex flex-wrap items-center gap-5">
              <Link
                to={config.ctaTo || '/boutique-contact'}
                className="group inline-flex min-h-[46px] items-center justify-center gap-2 bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] transition-colors duration-200 hover:bg-[#7C6035] whitespace-nowrap"
              >
                <span>{config.ctaLabel || 'Informations & itinéraire'}</span>
                <ArrowRight
                  className="lpb-icon-nudge h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>

              <Link
                to="/creations-sur-mesure"
                className="lpb-link-underline inline-flex min-h-[44px] items-center text-sm font-medium text-[#24211E] hover:text-[#7C6035] whitespace-nowrap"
              >
                Prendre rendez-vous pour un événement
              </Link>
            </div>
          </AnimatedSection>
        </div>

        {/* Partie 2 : Mini FAQ accessible avec accordéons animés */}
        <div className="mt-16 lg:mt-20">
          <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />
          <div className="grid grid-cols-1 gap-10 pt-14 lg:grid-cols-12 lg:pt-16">
            <AnimatedSection className="lg:col-span-4">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                Questions fréquentes
              </p>
              <h3 className="mt-3 font-serif text-3xl font-normal text-[#24211E]">
                Préparer votre commande en toute sérénité
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-[#625A52]">
                Délais de réservation, retrait en boutique à Rabat et conseils de conservation.
              </p>
              <Link
                to="/faq"
                className="group lpb-link-underline mt-5 inline-flex min-h-[42px] items-center gap-2 text-sm font-medium text-[#24211E] hover:text-[#7C6035]"
              >
                <span>Consulter toute la FAQ</span>
                <ArrowRight
                  className="lpb-icon-nudge h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </Link>
            </AnimatedSection>

            <AnimatedSection delay={0.08} className="lg:col-span-8 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5]">
              {homeFaq.map((item) => {
                const isOpen = openFaqId === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenFaqId(isOpen ? null : item.id)}
                      aria-expanded={isOpen}
                      aria-controls={`home-faq-panel-${item.id}`}
                      className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left text-[15px] font-medium text-[#24211E] hover:text-[#7C6035] transition-colors"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-[#7C6035] transition-transform duration-300 ease-out ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          id={`home-faq-panel-${item.id}`}
                          initial={prefersReduced ? { opacity: 1 } : { height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                          transition={{
                            duration: prefersReduced ? 0.01 : 0.3,
                            ease: LPB_EASE,
                          }}
                          className="overflow-hidden"
                        >
                          <div className="pb-5 pr-8 text-sm leading-relaxed text-[#625A52]">
                            {item.answer}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </AnimatedSection>
          </div>
        </div>

        {/* Partie 3 : Informations de réassurance (sobre, sans icônes décoratives superflues) */}
        <div className="mt-14 lg:mt-16">
          <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />
          <StaggeredGrid
            staggerDelay={0.07}
            className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {reassurance.map((item, idx) => (
              <StaggeredItem key={item.id} className="space-y-2">
                <p className="tabular-price text-xs font-medium text-[#7C6035]">0{idx + 1}</p>
                <h3 className="font-serif text-xl font-medium text-[#24211E]">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[#625A52]">{item.description}</p>
              </StaggeredItem>
            ))}
          </StaggeredGrid>
        </div>
      </div>
    </section>
  );
};
