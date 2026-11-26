import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../../data/initialData';
import { useLpbStore } from '../../store/LpbStoreContext';
import { AnimatedModal, LPB_EASE } from '../motion';

const PRIMARY_NAV = [
  { label: 'E-Shop', to: '/e-shop' },
  { label: 'Créations sur mesure', to: '/creations-sur-mesure' },
  { label: 'Notre Maison', to: '/notre-maison' },
  { label: 'Boutique & Contact', to: '/boutique-contact' },
  { label: 'FAQ', to: '/faq' },
];

export const Header: React.FC = () => {
  const { state, cartCount, setCartOpen, setSearchOpen } = useLpbStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  const { announcementBar, boutique } = state.settings;

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <motion.header
        initial={prefersReduced ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReduced ? 0.01 : 0.48,
          delay: prefersReduced ? 0 : 0.14,
          ease: LPB_EASE,
        }}
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          isScrolled
            ? 'border-[#D8D0C5]/90 bg-[#FAF9F6]/90 shadow-[0_6px_24px_-18px_rgba(36,33,30,0.28)] backdrop-blur-md'
            : 'border-[#D8D0C5] bg-[#FAF9F6]/97 backdrop-blur-sm'
        }`}
      >
        {/* Barre d'information facultative pilotée par les paramètres démo */}
        {announcementBar.enabled && announcementBar.message.trim().length > 0 && (
          <div className="border-b border-[#D8D0C5] bg-[#F4F1EA] px-4 py-2 text-center text-xs text-[#24211E]">
            <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span>{announcementBar.message}</span>
              {announcementBar.linkLabel && announcementBar.linkTo && (
                <Link
                  to={announcementBar.linkTo}
                  className="lpb-link-underline font-medium text-[#7C6035] hover:text-[#24211E] whitespace-nowrap"
                >
                  {announcementBar.linkLabel}
                </Link>
              )}
            </div>
          </div>
        )}

        <div
          className={`mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-4 transition-[height] duration-300 sm:px-6 lg:gap-8 lg:px-10 ${
            isScrolled ? 'h-[62px] sm:h-[68px]' : 'h-[72px] sm:h-[82px]'
          }`}
        >
          {/* Gauche : Menu mobile + Logo original LE PAIN BUL */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center text-[#24211E] hover:text-[#7C6035] transition-colors lg:hidden"
              aria-label="Ouvrir le menu de navigation"
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              <Menu className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>

            <Link
              to="/"
              className="inline-flex items-center py-1 shrink-0 transition-opacity duration-200 hover:opacity-90"
              aria-label="LE PAIN BUL — Retour à l'accueil"
            >
              <img
                src={BRAND_ASSETS.logo}
                alt="LE PAIN BUL — Maison de qualité fondée depuis 1928"
                className={`lpb-logo-blend w-auto object-contain transition-[height] duration-300 ${
                  isScrolled ? 'h-10 sm:h-12' : 'h-12 sm:h-14'
                }`}
              />
            </Link>
          </div>

          {/* Centre : Navigation principale desktop avec indicateur actif glissant */}
          <nav
            aria-label="Navigation principale"
            className="hidden lg:flex items-center gap-7 xl:gap-9"
          >
            {PRIMARY_NAV.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1.5 text-[14px] font-medium tracking-[0.01em] whitespace-nowrap shrink-0 transition-colors duration-200 ${
                    isActive
                      ? 'text-[#7C6035]'
                      : 'text-[#24211E] hover:text-[#7C6035]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="lpb-header-active-nav"
                        transition={{ duration: prefersReduced ? 0.01 : 0.3, ease: LPB_EASE }}
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#B89D69]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Droite : Recherche et Panier avec compteur animé */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex h-11 items-center justify-center gap-2 px-2.5 text-sm font-medium text-[#24211E] hover:text-[#7C6035] transition-colors whitespace-nowrap shrink-0"
              aria-label="Rechercher une création"
            >
              <Search className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden xl:inline text-[13px]">Rechercher</span>
            </button>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-11 items-center justify-center gap-2 border border-transparent px-3 text-sm font-medium text-[#24211E] hover:border-[#D8D0C5] hover:bg-[#FFFFFF] transition-all duration-200 whitespace-nowrap shrink-0"
              aria-label={`Ouvrir le panier (${cartCount} article${cartCount > 1 ? 's' : ''})`}
            >
              <ShoppingBag className="h-[18px] w-[18px]" strokeWidth={1.75} aria-hidden="true" />
              <span className="hidden sm:inline text-[13px]">Panier</span>
              <motion.span
                key={cartCount}
                initial={prefersReduced ? false : { scale: 0.82 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.28, ease: LPB_EASE }}
                className="tabular-price inline-flex min-w-[22px] items-center justify-center border border-[#D8D0C5] bg-[#F4F1EA] px-1.5 py-0.5 text-xs font-semibold text-[#24211E]"
                aria-live="polite"
              >
                {cartCount}
              </motion.span>
            </button>
          </div>
        </div>
      </motion.header>

      {/* Menu Mobile complet et accessible avec transition latérale */}
      <AnimatedModal
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        variant="left-drawer"
        id="mobile-navigation-drawer"
        ariaLabel="Menu mobile LE PAIN BUL"
        containerClassName="lg:hidden"
        panelClassName="fixed inset-y-0 left-0 flex w-full max-w-[360px] flex-col bg-[#FAF9F6] border-r border-[#D8D0C5] shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-[#D8D0C5] px-5 py-4">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="LE PAIN BUL — Accueil"
          >
            <img
              src={BRAND_ASSETS.logo}
              alt="LE PAIN BUL"
              className="lpb-logo-blend h-12 w-auto object-contain"
            />
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="inline-flex h-11 w-11 items-center justify-center text-[#24211E] hover:text-[#7C6035] transition-colors"
            aria-label="Fermer le menu"
          >
            <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-6">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setSearchOpen(true);
            }}
            className="mb-6 flex min-h-[44px] w-full items-center gap-3 border border-[#746A60] bg-[#FFFFFF] px-4 py-2.5 text-left text-sm text-[#625A52] hover:border-[#24211E] transition-colors"
          >
            <Search className="h-4 w-4 text-[#7C6035]" aria-hidden="true" />
            <span>Rechercher une pâtisserie…</span>
          </button>

          <nav aria-label="Navigation mobile" className="flex flex-col divide-y divide-[#D8D0C5]/70">
            {[
              { label: 'Accueil', to: '/' },
              ...PRIMARY_NAV,
            ].map((item, idx) => (
              <motion.div
                key={item.to}
                initial={prefersReduced ? { opacity: 1 } : { opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{
                  duration: prefersReduced ? 0.01 : 0.28,
                  delay: prefersReduced ? 0 : 0.05 + idx * 0.035,
                  ease: LPB_EASE,
                }}
              >
                <Link
                  to={item.to}
                  className="block py-3.5 font-serif text-2xl text-[#24211E] hover:text-[#7C6035] transition-colors"
                >
                  {item.label}
                </Link>
              </motion.div>
            ))}
            <Link
              to="/panier"
              className="flex items-center justify-between py-3.5 font-serif text-2xl text-[#24211E] hover:text-[#7C6035] transition-colors"
            >
              <span>Mon Panier</span>
              <span className="font-sans text-sm font-medium text-[#7C6035] tabular-price">
                {cartCount} article{cartCount > 1 ? 's' : ''}
              </span>
            </Link>
          </nav>

          <div className="mt-8 border-t border-[#D8D0C5] pt-6 text-sm text-[#625A52]">
            <p className="font-medium text-[#24211E]">{boutique.title}</p>
            <p className="mt-1">{boutique.addressLine1}</p>
            <p>{boutique.addressLine2}</p>
            <p className="mt-3 text-xs text-[#7C6035]">{boutique.hoursPrimary}</p>
            <p className="mt-1 text-xs">{boutique.phone}</p>
          </div>
        </div>

        <div className="border-t border-[#D8D0C5] bg-[#F4F1EA] px-5 py-4 flex items-center justify-between text-xs">
          <Link
            to="/admin"
            className="font-medium text-[#625A52] underline underline-offset-4 hover:text-[#24211E]"
          >
            Paramètres de démo
          </Link>
          <span className="text-[#625A52]">Rabat · Depuis 1928</span>
        </div>
      </AnimatedModal>
    </>
  );
};
