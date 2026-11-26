import React, { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  Check,
  ClipboardList,
  Database,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Package,
  Settings,
  ShieldAlert,
  X,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/initialData';
import { useLpbStore } from '../store/LpbStoreContext';
import { AnimatedModal, LPB_EASE, LPB_EASE_EXIT } from '../components/motion';
import { AdminDashboardTab, AdminTabId } from '../components/admin/AdminDashboardTab';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import { AdminOrdersTab } from '../components/admin/AdminOrdersTab';
import { AdminCustomRequestsTab } from '../components/admin/AdminCustomRequestsTab';
import { AdminCmsTab } from '../components/admin/AdminCmsTab';
import { AdminMediaTab } from '../components/admin/AdminMediaTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { AdminDataTab } from '../components/admin/AdminDataTab';

interface ToastState {
  message: string;
  type: 'success' | 'error';
}

const VALID_TABS: AdminTabId[] = [
  'dashboard',
  'products',
  'orders',
  'custom-requests',
  'cms',
  'media',
  'settings',
  'data',
];

const TAB_META: Record<AdminTabId, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Tableau de bord',
    subtitle: 'Vue synthétique calculée en direct depuis le stockage local de démonstration.',
  },
  products: {
    title: 'Gestion des produits',
    subtitle: 'Catalogue, variantes, tarifs en MAD, visuels et disponibilité synchronisés avec l’E-Shop.',
  },
  orders: {
    title: 'Commandes & Kanban de préparation',
    subtitle: 'Suivi dissocié : statut de commande, préparation/livraison et paiement à la réception.',
  },
  'custom-requests': {
    title: 'Demandes sur mesure & Messages',
    subtitle: 'Dossiers événementiels séparés du panier et messages de la boutique de Rabat.',
  },
  cms: {
    title: 'Pages & contenus (CMS)',
    subtitle: 'Édition cadrée des pages prédéfinies : brouillon, prévisualisation, publication et révisions.',
  },
  media: {
    title: 'Médiathèque locale',
    subtitle: 'Visuels du pack, imports compressés ≤ 200 Ko, textes alternatifs et protection des références.',
  },
  settings: {
    title: 'Paramètres de la Maison',
    subtitle: 'Services actifs, zones de livraison, créneaux indépendants, coordonnées et annonce.',
  },
  data: {
    title: 'Données de démonstration',
    subtitle: 'Export/import JSON validé (lpb-demo:v1), jeu d’exemple et réinitialisation propre.',
  },
};

export const AdminDemoPage: React.FC = () => {
  const { state, storageError, dismissStorageError } = useLpbStore();
  const prefersReduced = useReducedMotion();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const rawTab = searchParams.get('tab') as AdminTabId | null;
  const activeTab: AdminTabId = rawTab && VALID_TABS.includes(rawTab) ? rawTab : 'dashboard';

  const setActiveTab = useCallback(
    (tab: AdminTabId) => {
      setSearchParams(tab === 'dashboard' ? {} : { tab });
      setMobileMenuOpen(false);
      window.scrollTo({ top: 0, behavior: 'auto' });
    },
    [setSearchParams]
  );

  const notify = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const draftCount = Object.values(state.cmsPages).filter((p) => p.hasUnpublishedChanges).length;
  const pendingOrdersCount = state.demoOrders.filter(
    (o) =>
      o.orderStatus !== 'annulee' &&
      (o.fulfillmentStatus === 'a_preparer' || o.fulfillmentStatus === 'en_preparation')
  ).length;

  const navItems: {
    id: AdminTabId;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string;
  }[] = [
    { id: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    {
      id: 'products',
      label: 'Produits',
      icon: Package,
      badge: String(state.products.length),
    },
    {
      id: 'orders',
      label: 'Commandes',
      icon: ClipboardList,
      badge: pendingOrdersCount > 0 ? String(pendingOrdersCount) : String(state.demoOrders.length),
    },
    {
      id: 'custom-requests',
      label: 'Demandes sur mesure',
      icon: MessageSquare,
      badge: String(state.customRequests.length),
    },
    {
      id: 'cms',
      label: 'Pages & contenus',
      icon: FileText,
      badge: draftCount > 0 ? `${draftCount} br.` : undefined,
    },
    {
      id: 'media',
      label: 'Médiathèque',
      icon: ImageIcon,
      badge: String(state.mediaLibrary.length),
    },
    { id: 'settings', label: 'Paramètres', icon: Settings },
    { id: 'data', label: 'Données démo', icon: Database },
  ];

  const SidebarContent = (
    <div className="flex h-full flex-col bg-[#F4F1EA] text-[#24211E]">
      {/* Identité Le Pain Bul + Mention Mode démonstration */}
      <div className="border-b border-[#D8D0C5] px-5 py-5">
        <Link to="/" aria-label="Retour au site public LE PAIN BUL" className="inline-block">
          <img
            src={BRAND_ASSETS.logo}
            alt="LE PAIN BUL — Maison de qualité fondée depuis 1928"
            className="lpb-logo-blend h-12 w-auto object-contain"
          />
        </Link>
        <div className="mt-3 border border-[#B89D69] bg-[#FAF9F6] px-2.5 py-2 text-[11px] leading-snug">
          <p className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
            Mode démonstration
          </p>
          <p className="mt-0.5 text-[#625A52]">
            Accès ADMIN simulé sans authentification serveur (production : Supabase Auth).
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav aria-label="Navigation du back-office" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[42px] w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[#24211E] text-[#FAF9F6]'
                      : 'text-[#24211E] hover:bg-[#FAF9F6] hover:text-[#7C6035]'
                  }`}
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active ? 'text-[#B89D69]' : 'text-[#7C6035]'
                      }`}
                    />
                    <span className="truncate">{item.label}</span>
                  </span>
                  {item.badge && (
                    <span
                      className={`tabular-price shrink-0 px-1.5 py-0.5 text-[10px] ${
                        active
                          ? 'bg-[#FAF9F6]/15 text-[#FAF9F6]'
                          : 'border border-[#D8D0C5] bg-[#FFFFFF] text-[#625A52]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Liens retour site public */}
      <div className="border-t border-[#D8D0C5] p-4 space-y-2 text-xs">
        <Link
          to="/"
          className="flex min-h-[38px] w-full items-center justify-between border border-[#746A60] bg-[#FFFFFF] px-3 font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6] transition-colors"
        >
          <span>Voir le site public</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
        <Link
          to="/e-shop"
          className="flex min-h-[36px] w-full items-center justify-between px-3 text-[#625A52] hover:text-[#24211E]"
        >
          <span>Ouvrir l’E-Shop</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[#FAF9F6] text-[#24211E]">
      {/* Sidebar Desktop */}
      <aside className="hidden w-[264px] shrink-0 border-r border-[#D8D0C5] lg:block">
        <div className="sticky top-0 h-screen">{SidebarContent}</div>
      </aside>

      {/* Drawer Mobile / Tablette */}
      <AnimatedModal
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        variant="left-drawer"
        ariaLabel="Menu du back-office"
        zIndexClass="z-50"
        containerClassName="flex lg:hidden"
        backdropClassName="bg-[#24211E]/50"
        panelClassName="relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-[#D8D0C5]"
      >
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          aria-label="Fermer le menu"
          className="absolute right-3 top-3 z-20 inline-flex h-9 w-9 items-center justify-center border border-[#D8D0C5] bg-[#FFFFFF] text-[#24211E] hover:border-[#24211E] transition-colors"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
        {SidebarContent}
      </AnimatedModal>

      {/* Colonne principale */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header ADMIN */}
        <header className="sticky top-0 z-20 border-b border-[#D8D0C5] bg-[#FFFFFF]/95 backdrop-blur-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Ouvrir le menu d’administration"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center border border-[#D8D0C5] text-[#24211E] lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-serif text-2xl font-normal text-[#24211E] sm:text-3xl truncate">
                    {TAB_META[activeTab].title}
                  </h1>
                  <span className="inline-flex items-center gap-1 border border-[#B89D69] bg-[#F4F1EA] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7C6035]">
                    <ShieldAlert className="h-3 w-3" aria-hidden="true" />
                    Mode démonstration
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-[#625A52] truncate">
                  {TAB_META[activeTab].subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <Link
                to="/e-shop"
                className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#746A60] bg-[#FAF9F6] px-3.5 text-xs font-medium text-[#24211E] hover:border-[#24211E]"
              >
                <span>E-Shop</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
              <Link
                to="/"
                className="inline-flex min-h-[38px] items-center gap-1.5 bg-[#24211E] px-3.5 text-xs font-medium text-[#FAF9F6] hover:bg-[#7C6035]"
              >
                <span>Site public</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        {/* Alertes quota localStorage & Toast feedback */}
        <div className="px-4 pt-5 sm:px-6 lg:px-8 space-y-3">
          <AnimatePresence>
            {storageError && (
              <motion.div
                key="admin-storage-error"
                role="alert"
                initial={prefersReduced ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4, transition: { duration: 0.16, ease: LPB_EASE_EXIT } }}
                transition={{ duration: 0.2, ease: LPB_EASE }}
                className="flex items-start justify-between gap-3 border border-[#7C6035] bg-[#F4F1EA] px-4 py-3 text-xs text-[#24211E]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]" aria-hidden="true" />
                  <p>{storageError}</p>
                </div>
                <button
                  type="button"
                  onClick={dismissStorageError}
                  aria-label="Fermer l’alerte de stockage"
                  className="text-[#625A52] hover:text-[#24211E]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </motion.div>
            )}

            {toast && (
              <motion.div
                key={toast.message}
                role="status"
                initial={prefersReduced ? false : { opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4, transition: { duration: 0.16, ease: LPB_EASE_EXIT } }}
                transition={{ duration: 0.2, ease: LPB_EASE }}
                className={`flex items-center justify-between gap-3 border px-4 py-3 text-xs ${
                  toast.type === 'error'
                    ? 'border-[#7C6035] bg-[#F4F1EA] text-[#24211E]'
                    : 'border-[#B89D69] bg-[#FFFFFF] text-[#24211E]'
                }`}
              >
                <span className="flex items-center gap-2 font-medium">
                  {toast.type === 'error' ? (
                    <AlertCircle className="h-4 w-4 text-[#7C6035]" aria-hidden="true" />
                  ) : (
                    <Check className="h-4 w-4 text-[#7C6035]" aria-hidden="true" />
                  )}
                  <span>{toast.message}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setToast(null)}
                  aria-label="Fermer la notification"
                  className="text-[#625A52] hover:text-[#24211E]"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Contenu de la section active */}
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <motion.div
            key={activeTab}
            initial={prefersReduced ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.18, ease: LPB_EASE }}
          >
            {activeTab === 'dashboard' && <AdminDashboardTab onNavigate={setActiveTab} />}
            {activeTab === 'products' && <AdminProductsTab onNotify={notify} />}
            {activeTab === 'orders' && <AdminOrdersTab onNotify={notify} />}
            {activeTab === 'custom-requests' && <AdminCustomRequestsTab onNotify={notify} />}
            {activeTab === 'cms' && <AdminCmsTab onNotify={notify} />}
            {activeTab === 'media' && <AdminMediaTab onNotify={notify} />}
            {activeTab === 'settings' && <AdminSettingsTab onNotify={notify} />}
            {activeTab === 'data' && <AdminDataTab onNotify={notify} />}
          </motion.div>
        </main>
      </div>
    </div>
  );
};
