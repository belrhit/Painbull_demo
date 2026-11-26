import React from 'react';
import { Link } from 'react-router-dom';
import { BRAND_ASSETS } from '../../data/initialData';
import { useLpbStore } from '../../store/LpbStoreContext';

export const Footer: React.FC = () => {
  const { state } = useLpbStore();
  const { boutique } = state.settings;

  return (
    <footer className="border-t border-[#D8D0C5] bg-[#F4F1EA] text-[#24211E]">
      <div className="mx-auto max-w-[1360px] px-4 py-14 sm:px-6 lg:px-10 lg:py-20">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-12">
          {/* Colonne Identité */}
          <div className="lg:col-span-4">
            <Link to="/" aria-label="LE PAIN BUL — Accueil" className="inline-block">
              <img
                src={BRAND_ASSETS.logo}
                alt="LE PAIN BUL — Maison de qualité fondée depuis 1928"
                className="lpb-logo-blend h-16 w-auto object-contain"
              />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-[#625A52]">
              Maison de pâtisserie et viennoiserie artisanale établie à Rabat depuis 1928.
              Créations façonnées chaque matin à l’atelier, retrait en boutique et pièces sur mesure.
            </p>
          </div>

          {/* Navigation E-Shop & Maison */}
          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#7C6035]">
              La Maison & E-Shop
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#24211E]">
              <li>
                <Link to="/e-shop" className="lpb-link-underline hover:text-[#7C6035] transition-colors">
                  E-Shop & Collections
                </Link>
              </li>
              <li>
                <Link to="/creations-sur-mesure" className="lpb-link-underline hover:text-[#7C6035] transition-colors">
                  Créations sur mesure
                </Link>
              </li>
              <li>
                <Link to="/notre-maison" className="lpb-link-underline hover:text-[#7C6035] transition-colors">
                  Notre Maison depuis 1928
                </Link>
              </li>
              <li>
                <Link to="/boutique-contact" className="lpb-link-underline hover:text-[#7C6035] transition-colors">
                  Boutique & Contact
                </Link>
              </li>
              <li>
                <Link to="/faq" className="lpb-link-underline hover:text-[#7C6035] transition-colors">
                  Questions fréquentes (FAQ)
                </Link>
              </li>
            </ul>
          </div>

          {/* Coordonnées configurables */}
          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#7C6035]">
              Boutique de Rabat
            </h2>
            <address className="mt-4 not-italic space-y-2 text-sm text-[#625A52]">
              <p className="font-medium text-[#24211E]">{boutique.addressLine1}</p>
              <p>{boutique.addressLine2}</p>
              <p className="pt-1 text-[#24211E]">{boutique.hoursPrimary}</p>
              <p className="text-xs italic text-[#7C6035]">{boutique.hoursValidationNote}</p>
              <p className="text-xs">{boutique.hoursSecondary}</p>
              <p className="pt-1">
                <a
                  href={`tel:${boutique.phone.replace(/\s+/g, '')}`}
                  className="lpb-link-underline text-[#24211E] hover:text-[#7C6035] transition-colors"
                >
                  {boutique.phone}
                </a>
              </p>
              <p>
                <a
                  href={`mailto:${boutique.email}`}
                  className="lpb-link-underline text-[#24211E] hover:text-[#7C6035] transition-colors"
                >
                  {boutique.email}
                </a>
              </p>
            </address>
          </div>

          {/* Informations légales & Espace démo */}
          <div className="lg:col-span-2">
            <h2 className="font-sans text-xs font-semibold tracking-[0.12em] uppercase text-[#7C6035]">
              Informations
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#625A52]">
              <li>
                <Link to="/mentions-legales" className="lpb-link-underline hover:text-[#24211E] transition-colors">
                  Mentions légales
                </Link>
              </li>
              <li>
                <Link to="/cgv" className="lpb-link-underline hover:text-[#24211E] transition-colors">
                  Conditions de vente
                </Link>
              </li>
              <li>
                <Link to="/confidentialite" className="lpb-link-underline hover:text-[#24211E] transition-colors">
                  Confidentialité
                </Link>
              </li>
              <li className="pt-2 border-t border-[#D8D0C5]/80">
                <Link
                  to="/admin"
                  className="lpb-link-underline text-[#7C6035] hover:text-[#24211E] font-medium transition-colors"
                >
                  Espace démo / Admin
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#D8D0C5] pt-6 text-xs text-[#625A52] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} LE PAIN BUL — Rabat, Maroc. Tous droits réservés.</p>
          <p>Tarifs indiqués en Dirhams Marocains (MAD) TTC · Présentation interactive de démonstration.</p>
        </div>
      </div>
    </footer>
  );
};
