import React, { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import { Eye, ArrowLeft } from 'lucide-react';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from './CartDrawer';
import { SearchOverlay } from './SearchOverlay';
import { ProductModal } from '../shared/ProductModal';
import { PageTransition } from '../motion';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const location = useLocation();
  const navigationType = useNavigationType();
  const { pathname, hash, key } = location;
  const [searchParams] = useSearchParams();
  const isAdminRoute = pathname.startsWith('/admin');
  const isDraftPreview = !isAdminRoute && searchParams.get('preview') === 'draft';

  // Mémorisation des positions de défilement par clé et chemin pour un retour fluide (ex. retour vers /e-shop)
  const scrollPositionsRef = useRef<Map<string, number>>(new Map());
  const currentKeyRef = useRef<string>(`${pathname}:${key}`);

  useEffect(() => {
    currentKeyRef.current = `${pathname}:${key}`;
  }, [pathname, key]);

  useEffect(() => {
    if (isAdminRoute) return;
    const handleScroll = () => {
      const y = window.scrollY;
      scrollPositionsRef.current.set(currentKeyRef.current, y);
      scrollPositionsRef.current.set(pathname, y);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, [pathname, isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return;

    if (hash) {
      const rafId = window.requestAnimationFrame(() => {
        const target = document.getElementById(hash.slice(1));
        if (target) {
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    if (navigationType === 'POP') {
      const savedY =
        scrollPositionsRef.current.get(`${pathname}:${key}`) ??
        scrollPositionsRef.current.get(pathname);
      if (typeof savedY === 'number' && savedY > 0) {
        const rafId = window.requestAnimationFrame(() => {
          window.scrollTo({ top: savedY, behavior: 'auto' });
        });
        return () => window.cancelAnimationFrame(rafId);
      }
    }

    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash, key, navigationType, isAdminRoute]);

  // Le back-office ADMIN dispose de sa propre coque dédiée (sidebar + header)
  if (isAdminRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#24211E]">
      <a
        href="#contenu-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-[#24211E] focus:px-4 focus:py-2 focus:text-sm focus:text-[#FAF9F6]"
      >
        Aller au contenu principal
      </a>

      {isDraftPreview && (
        <div
          role="status"
          className="border-b border-[#B89D69] bg-[#24211E] px-4 py-2.5 text-xs text-[#FAF9F6]"
        >
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Eye className="h-4 w-4 text-[#B89D69]" aria-hidden="true" />
              <span>
                <strong>Prévisualisation du brouillon CMS (non publié)</strong> — Les visiteurs
                voient toujours la version publiée tant que vous ne cliquez pas sur « Publier ».
              </span>
            </div>
            <div className="flex items-center gap-3">
              <Link
                to={pathname}
                className="underline decoration-[#B89D69] underline-offset-4 hover:text-[#B89D69]"
              >
                Voir la version publiée
              </Link>
              <Link
                to="/admin?tab=cms"
                className="inline-flex items-center gap-1.5 border border-[#B89D69] px-3 py-1 font-medium text-[#FAF9F6] hover:bg-[#7C6035]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retour au CMS</span>
              </Link>
            </div>
          </div>
        </div>
      )}

      <Header />
      <main id="contenu-principal" className="flex flex-1 flex-col">
        <PageTransition routeKey={pathname}>{children}</PageTransition>
      </main>
      <Footer />
      <CartDrawer />
      <SearchOverlay />
      <ProductModal />
    </div>
  );
};
