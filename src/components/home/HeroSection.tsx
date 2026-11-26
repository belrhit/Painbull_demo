import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { HomepageSectionConfig } from '../../types/lpb';
import { BRAND_ASSETS } from '../../data/initialData';
import { LPB_EASE, RevealText } from '../motion';

interface HeroSectionProps {
  config: HomepageSectionConfig;
}

/**
 * Découpe harmonieusement un titre éditorial en 2 à 3 lignes équilibrées
 * pour la révélation ligne par ligne avec masque vertical.
 */
function splitTitleIntoLines(title: string): string[] {
  const explicitLines = title
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (explicitLines.length > 1) return explicitLines;

  const words = title.trim().split(/\s+/);
  if (words.length <= 3) return [title.trim()];

  const targetLines = words.length >= 7 ? 3 : 2;
  const wordsPerLine = Math.ceil(words.length / targetLines);
  const result: string[] = [];
  for (let i = 0; i < words.length; i += wordsPerLine) {
    result.push(words.slice(i, i + wordsPerLine).join(' '));
  }
  return result;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ config }) => {
  const heroImage = config.imageUrl || BRAND_ASSETS.tempHeroTable;
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReduced = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia('(min-width: 1024px) and (pointer: fine)');
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const enableParallax = isDesktop && !prefersReduced;
  const backdropY = useTransform(scrollYProgress, [0, 1], enableParallax ? [0, 28] : [0, 0]);

  const titleLines = useMemo(() => splitTitleIntoLines(config.title), [config.title]);

  const handleScrollDiscover = () => {
    const nextEl =
      document.getElementById('univers') ||
      document.getElementById('collections') ||
      document.getElementById('creations-selectionnees');
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-labelledby="hero-heading"
      className="relative bg-[#FAF9F6] border-b border-[#D8D0C5]"
    >
      <div className="relative mx-auto max-w-[1440px]">
        {/* Version desktop & tablette : photographie panoramique avec voile ivoire mesuré à gauche */}
        <div className="relative min-h-[540px] sm:min-h-[600px] lg:min-h-[680px] flex items-center overflow-hidden bg-[#F4F1EA]">
          <motion.div
            style={enableParallax ? { y: backdropY } : undefined}
            className="absolute inset-0 will-change-transform"
          >
            <motion.img
              src={heroImage}
              alt={
                config.imageAlt ||
                'Présentation de pâtisseries artisanales Le Pain Bul sur pierre travertin claire'
              }
              referrerPolicy="no-referrer"
              loading="eager"
              initial={prefersReduced ? { scale: 1, opacity: 1 } : { scale: 1.06, opacity: 0.72 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{
                duration: prefersReduced ? 0.01 : 1.35,
                ease: LPB_EASE,
              }}
              className="h-full w-full object-cover object-right sm:object-center"
            />
          </motion.div>

          {/* Voile contrasté mesuré garantissant une lisibilité WCAG AA sur tout support */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#FAF9F6]/96 via-[#FAF9F6]/82 to-[#FAF9F6]/45 sm:bg-gradient-to-r sm:from-[#FAF9F6]/96 sm:via-[#FAF9F6]/78 sm:to-transparent"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1360px] px-4 py-16 sm:px-6 sm:py-20 lg:px-10 lg:py-24">
            <div className="max-w-[580px]">
              {config.eyebrow && (
                <motion.p
                  initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReduced ? 0.01 : 0.55,
                    delay: prefersReduced ? 0 : 0.16,
                    ease: LPB_EASE,
                  }}
                  className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]"
                >
                  {config.eyebrow}
                </motion.p>
              )}

              <RevealText
                as="h1"
                id="hero-heading"
                lines={titleLines}
                immediate
                delay={0.28}
                stagger={0.11}
                className="mt-4 font-serif text-[2.45rem] font-normal leading-[1.08] tracking-[-0.01em] text-[#24211E] sm:text-[3.25rem] lg:text-[4rem]"
              />

              {config.subtitle && (
                <motion.p
                  initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: prefersReduced ? 0.01 : 0.65,
                    delay: prefersReduced ? 0 : 0.62,
                    ease: LPB_EASE,
                  }}
                  className="mt-5 max-w-[50ch] text-[15px] leading-relaxed text-[#625A52] sm:text-base"
                >
                  {config.subtitle}
                </motion.p>
              )}

              <motion.div
                initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: prefersReduced ? 0.01 : 0.6,
                  delay: prefersReduced ? 0 : 0.78,
                  ease: LPB_EASE,
                }}
                className="mt-8 flex flex-wrap items-center gap-4 sm:gap-6"
              >
                <Link
                  to={config.ctaTo || '/e-shop'}
                  className="group inline-flex min-h-[48px] items-center justify-center gap-2.5 bg-[#24211E] px-7 py-3.5 text-sm font-medium tracking-[0.02em] text-[#FAF9F6] transition-all duration-300 hover:bg-[#7C6035] whitespace-nowrap"
                >
                  <span>{config.ctaLabel || 'Découvrir nos créations'}</span>
                  <ArrowRight
                    className="lpb-icon-nudge h-4 w-4"
                    strokeWidth={1.75}
                    aria-hidden="true"
                  />
                </Link>

                {config.secondaryCtaLabel && config.secondaryCtaTo && (
                  <a
                    href={config.secondaryCtaTo}
                    className="lpb-link-underline inline-flex min-h-[44px] items-center text-sm font-medium text-[#24211E] transition-colors duration-200 hover:text-[#7C6035] whitespace-nowrap"
                  >
                    {config.secondaryCtaLabel}
                  </a>
                )}
              </motion.div>
            </div>
          </div>

          {/* Indicateur discret « Défiler pour découvrir » */}
          <motion.button
            type="button"
            onClick={handleScrollDiscover}
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: prefersReduced ? 0.01 : 0.6,
              delay: prefersReduced ? 0 : 1.05,
              ease: LPB_EASE,
            }}
            className="hidden sm:inline-flex items-center gap-3 absolute bottom-6 left-6 lg:left-10 z-10 text-[11px] font-medium uppercase tracking-[0.14em] text-[#625A52] hover:text-[#24211E] transition-colors"
            aria-label="Défiler pour découvrir les univers Le Pain Bul"
          >
            <span
              aria-hidden="true"
              className="relative block h-7 w-px overflow-hidden bg-[#D8D0C5]"
            >
              <span className="lpb-scroll-line absolute inset-x-0 top-0 h-full bg-[#B89D69]" />
            </span>
            <span>Défiler pour découvrir</span>
          </motion.button>

          {config.isOfficialPhoto === false && (
            <span className="pointer-events-none absolute bottom-3 right-4 z-10 bg-[#FAF9F6]/85 px-2.5 py-1 text-[11px] text-[#625A52] backdrop-blur-[2px]">
              Visuel d’ambiance temporaire
            </span>
          )}
        </div>
      </div>
    </section>
  );
};
