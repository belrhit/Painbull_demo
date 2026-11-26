import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLpbStore } from '../store/LpbStoreContext';
import { useCmsPage } from '../hooks/useCmsPage';
import { AnimatedSection, LPB_EASE, RevealText } from '../components/motion';

export const FaqPage: React.FC = () => {
  const { state } = useLpbStore();
  const prefersReduced = useReducedMotion();
  const { getSection } = useCmsPage('faq');
  const headerBlock = getSection('faq-header');
  const servicesBlock = getSection('faq-services');
  const { fulfillment, boutique } = state.settings;

  const activeFaqItems = useMemo(() => {
    return state.faq.filter((item) => {
      if (item.requiresDelivery && !fulfillment.deliveryEnabled) return false;
      if (item.requiresPickup && !fulfillment.pickupEnabled) return false;
      return true;
    });
  }, [state.faq, fulfillment.deliveryEnabled, fulfillment.pickupEnabled]);

  const categories = useMemo(
    () => ['Toutes', ...Array.from(new Set(activeFaqItems.map((f) => f.category)))],
    [activeFaqItems]
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('Toutes');
  const [openId, setOpenId] = useState<string | null>(activeFaqItems[0]?.id ?? null);

  useEffect(() => {
    if (!categories.includes(selectedCategory)) {
      setSelectedCategory('Toutes');
    }
  }, [categories, selectedCategory]);

  const visibleItems = useMemo(
    () =>
      selectedCategory === 'Toutes'
        ? activeFaqItems
        : activeFaqItems.filter((item) => item.category === selectedCategory),
    [activeFaqItems, selectedCategory]
  );

  return (
    <div className="bg-[#FAF9F6] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1040px] px-4 sm:px-6 lg:px-10">
        {headerBlock?.visible !== false && (
          <>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
              {headerBlock?.eyebrow || 'Informations pratiques'}
            </p>
            <RevealText
              as="h1"
              immediate
              className="mt-3 font-serif text-4xl font-normal text-[#24211E] sm:text-5xl"
            >
              {headerBlock?.title || 'Questions fréquentes'}
            </RevealText>
            <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-[#625A52]">
              {headerBlock?.subtitle ||
                'Les réponses ci-dessous s’adaptent automatiquement aux services activés dans la boutique de démonstration (retrait, livraison, paiement à la réception et créations sur mesure).'}
            </p>
          </>
        )}

        {/* Rappel sobre des services actifs */}
        {servicesBlock?.visible !== false && (
          <AnimatedSection className="mt-7 grid grid-cols-1 gap-4 border border-[#D8D0C5] bg-[#FFFFFF] p-5 text-xs sm:grid-cols-3">
            <div>
              <p className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                Retrait en boutique
              </p>
              <p className="mt-1 text-[#24211E]">
                {fulfillment.pickupEnabled
                  ? `Activé · ${boutique.addressLine1}`
                  : 'Temporairement désactivé en démonstration'}
              </p>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                Livraison à Rabat
              </p>
              <p className="mt-1 text-[#24211E]">
                {fulfillment.deliveryEnabled
                  ? `Activée (${fulfillment.deliveryZones.filter((z) => z.enabled).length} zones desservies)`
                  : 'Actuellement désactivée dans les paramètres démo'}
              </p>
            </div>
            <div>
              <p className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">Règlement</p>
              <p className="mt-1 text-[#24211E]">Paiement à la réception uniquement (en MAD)</p>
            </div>
          </AnimatedSection>
        )}

        {/* Filtres thématiques avec indicateur glissant */}
        <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filtrer par thème">
          {categories.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={active}
                className={`relative min-h-[40px] border px-4 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#24211E] text-[#FAF9F6]'
                    : 'border-[#D8D0C5] bg-[#FFFFFF] text-[#24211E] hover:border-[#746A60]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReduced ? undefined : 'faq-active-cat'}
                    transition={{ duration: 0.28, ease: LPB_EASE }}
                    className="absolute inset-0 bg-[#24211E]"
                    aria-hidden="true"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-8 divide-y divide-[#D8D0C5] border-y border-[#D8D0C5] bg-[#FFFFFF]">
          {visibleItems.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div key={item.id} className="px-5 sm:px-7">
                <button
                  type="button"
                  onClick={() => setOpenId(isOpen ? null : item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  className="flex min-h-[60px] w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-[#7C6035]"
                >
                  <div>
                    <span className="block text-[11px] font-medium text-[#7C6035]">
                      {item.category}
                    </span>
                    <span className="mt-0.5 block text-[15px] font-medium text-[#24211E]">
                      {item.question}
                    </span>
                  </div>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#7C6035] transition-transform duration-300 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      id={`faq-answer-${item.id}`}
                      key="faq-panel"
                      initial={prefersReduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
                      transition={{ duration: prefersReduced ? 0.01 : 0.3, ease: LPB_EASE }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pr-8 text-sm leading-relaxed text-[#625A52]">
                        {item.answer}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>

        <AnimatedSection className="mt-12 flex flex-col items-start justify-between gap-4 border border-[#D8D0C5] bg-[#F4F1EA] p-6 sm:flex-row sm:items-center">
          <div>
            <p className="font-serif text-2xl text-[#24211E]">
              Besoin d’une précision complémentaire ?
            </p>
            <p className="mt-1 text-sm text-[#625A52]">
              Boutique de Rabat · {boutique.hoursPrimary} ({boutique.hoursValidationNote}).
            </p>
          </div>
          <Link
            to="/boutique-contact"
            className="inline-flex min-h-[44px] items-center justify-center bg-[#24211E] px-6 py-2.5 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors whitespace-nowrap"
          >
            Contacter la boutique
          </Link>
        </AnimatedSection>
      </div>
    </div>
  );
};
