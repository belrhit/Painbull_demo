import React, { useMemo } from 'react';
import {
  ArrowRight,
  ClipboardList,
  Database,
  FileText,
  Info,
  Package,
  Sparkles,
} from 'lucide-react';
import { useLpbStore } from '../../store/LpbStoreContext';
import { formatMadFromCents, formatShortDate } from '../../utils/format';

export type AdminTabId =
  | 'dashboard'
  | 'products'
  | 'orders'
  | 'custom-requests'
  | 'cms'
  | 'media'
  | 'settings'
  | 'data';

interface AdminDashboardTabProps {
  onNavigate: (tab: AdminTabId) => void;
}

export const AdminDashboardTab: React.FC<AdminDashboardTabProps> = ({ onNavigate }) => {
  const { state } = useLpbStore();

  const metrics = useMemo(() => {
    const activeOrders = state.demoOrders.filter((o) => o.orderStatus !== 'annulee');
    const totalAmountCents = activeOrders.reduce((sum, o) => sum + o.totalCents, 0);
    const toPrepareCount = activeOrders.filter(
      (o) => o.fulfillmentStatus === 'a_preparer' || o.fulfillmentStatus === 'en_preparation'
    ).length;
    const publishedProducts = state.products.filter((p) => p.published).length;
    const unavailableProducts = state.products.filter(
      (p) => p.published && p.availability === 'unavailable'
    ).length;
    const openCustomRequests = state.customRequests.filter((r) => r.status !== 'Clôturée').length;
    const sampleOrdersCount = state.demoOrders.filter((o) => o.isSampleData).length;
    const draftPagesCount = Object.values(state.cmsPages).filter(
      (p) => p.hasUnpublishedChanges
    ).length;

    return {
      ordersCount: state.demoOrders.length,
      totalAmountCents,
      toPrepareCount,
      publishedProducts,
      totalProducts: state.products.length,
      unavailableProducts,
      customRequestsCount: state.customRequests.length,
      openCustomRequests,
      sampleOrdersCount,
      draftPagesCount,
    };
  }, [state]);

  const kpis = [
    {
      label: 'Commandes de démonstration',
      value: String(metrics.ordersCount),
      detail: `${metrics.sampleOrdersCount} simulée(s) d’exemple`,
      tab: 'orders' as AdminTabId,
    },
    {
      label: 'Montant des commandes',
      value: formatMadFromCents(metrics.totalAmountCents),
      detail: 'Hors commandes annulées · Paiement à la réception',
      tab: 'orders' as AdminTabId,
    },
    {
      label: 'Commandes à préparer',
      value: String(metrics.toPrepareCount),
      detail: 'Statuts « À préparer » ou « En préparation »',
      tab: 'orders' as AdminTabId,
    },
    {
      label: 'Demandes sur mesure',
      value: String(metrics.customRequestsCount),
      detail: `${metrics.openCustomRequests} dossier(s) ouvert(s) · Séparé du panier`,
      tab: 'custom-requests' as AdminTabId,
    },
    {
      label: 'Produits publiés',
      value: `${metrics.publishedProducts} / ${metrics.totalProducts}`,
      detail: `${metrics.unavailableProducts} indisponible(s) actuellement`,
      tab: 'products' as AdminTabId,
    },
  ];

  return (
    <div className="space-y-8">
      {/* Mention explicite des données simulées */}
      <div className="flex items-start gap-3 border border-[#B89D69] bg-[#F4F1EA] p-4 text-xs leading-relaxed text-[#24211E]">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]" aria-hidden="true" />
        <div>
          <p className="font-semibold">
            Indicateurs calculés en direct sur vos données locales (<code>lpb-demo:v1</code>)
          </p>
          <p className="mt-0.5 text-[#625A52]">
            Les enregistrements marqués « Exemple simulé » servent à illustrer l’activité de la
            Maison lors de la présentation client. Aucune commande réelle n’est transmise et aucun
            paiement bancaire n’est encaissé.
          </p>
        </div>
      </div>

      {/* Grille des 5 KPIs */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            type="button"
            onClick={() => onNavigate(kpi.tab)}
            className="group flex flex-col justify-between border border-[#D8D0C5] bg-[#FFFFFF] p-5 text-left transition-colors hover:border-[#7C6035]"
          >
            <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
              {kpi.label}
            </span>
            <span className="tabular-price mt-3 font-serif text-3xl font-normal text-[#24211E]">
              {kpi.value}
            </span>
            <span className="mt-2 text-xs text-[#625A52]">{kpi.detail}</span>
          </button>
        ))}
      </div>

      {/* Activité récente : Commandes & Demandes sur mesure */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 border border-[#D8D0C5] bg-[#FFFFFF] p-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#D8D0C5] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                Dernières commandes enregistrées
              </h2>
              <p className="text-xs text-[#625A52]">
                Suivi distinct : commande, préparation/livraison et paiement à la réception.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7C6035] hover:text-[#24211E]"
            >
              <span>Ouvrir le Kanban</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {state.demoOrders.length === 0 ? (
            <p className="py-8 text-sm text-[#625A52]">
              Aucune commande enregistrée. Passez une commande test depuis l’E-Shop ou chargez le
              jeu de données d’exemple.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D8D0C5] text-[#7C6035]">
                    <th className="py-2 pr-3 font-semibold">Référence</th>
                    <th className="py-2 px-2 font-semibold">Client</th>
                    <th className="py-2 px-2 font-semibold">Créneau</th>
                    <th className="py-2 pl-2 text-right font-semibold">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D8D0C5]/70">
                  {state.demoOrders.slice(0, 5).map((order) => (
                    <tr key={order.id}>
                      <td className="py-2.5 pr-3 font-medium text-[#24211E]">
                        {order.id}
                        {order.isSampleData && (
                          <span className="ml-1.5 text-[10px] font-normal text-[#7C6035]">
                            (simulée)
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-2 text-[#625A52]">{order.customerName}</td>
                      <td className="py-2.5 px-2 text-[#625A52]">
                        {order.pickupDate} · {order.pickupSlot}
                      </td>
                      <td className="tabular-price py-2.5 pl-2 text-right font-semibold text-[#24211E]">
                        {formatMadFromCents(order.totalCents)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="lg:col-span-5 border border-[#D8D0C5] bg-[#FFFFFF] p-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#D8D0C5] pb-4">
            <div>
              <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                Demandes sur mesure
              </h2>
              <p className="text-xs text-[#625A52]">
                Totalement séparées du panier et des commandes.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('custom-requests')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7C6035] hover:text-[#24211E]"
            >
              <span>Tout consulter</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          {state.customRequests.length === 0 ? (
            <p className="py-8 text-sm text-[#625A52]">
              Aucune demande sur mesure dans le stockage local.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#D8D0C5]/70">
              {state.customRequests.slice(0, 4).map((req) => (
                <li key={req.id} className="py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-[#24211E]">
                      {req.fullName}
                      {req.isSampleData && (
                        <span className="ml-1 text-[10px] font-normal text-[#7C6035]">
                          (simulée)
                        </span>
                      )}
                    </span>
                    <span className="border border-[#D8D0C5] bg-[#FAF9F6] px-2 py-0.5 text-[11px] text-[#7C6035]">
                      {req.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[#625A52]">
                    {req.eventType} · {req.guests} · Reçue le {formatShortDate(req.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Accès rapides & état du CMS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button
          type="button"
          onClick={() => onNavigate('products')}
          className="flex items-start gap-3 border border-[#D8D0C5] bg-[#FFFFFF] p-4 text-left hover:border-[#24211E]"
        >
          <Package className="mt-0.5 h-4 w-4 text-[#7C6035]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-[#24211E]">Gérer le catalogue</p>
            <p className="mt-0.5 text-xs text-[#625A52]">
              Créer, éditer variantes, prix MAD et visuels.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('cms')}
          className="flex items-start gap-3 border border-[#D8D0C5] bg-[#FFFFFF] p-4 text-left hover:border-[#24211E]"
        >
          <FileText className="mt-0.5 h-4 w-4 text-[#7C6035]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-[#24211E]">Pages & contenus CMS</p>
            <p className="mt-0.5 text-xs text-[#625A52]">
              {metrics.draftPagesCount > 0
                ? `${metrics.draftPagesCount} page(s) avec brouillon non publié`
                : 'Toutes les pages prédéfinies sont publiées'}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('orders')}
          className="flex items-start gap-3 border border-[#D8D0C5] bg-[#FFFFFF] p-4 text-left hover:border-[#24211E]"
        >
          <ClipboardList className="mt-0.5 h-4 w-4 text-[#7C6035]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-[#24211E]">Kanban de préparation</p>
            <p className="mt-0.5 text-xs text-[#625A52]">
              Suivre préparation, remise et encaissement séparément.
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('data')}
          className="flex items-start gap-3 border border-[#D8D0C5] bg-[#FFFFFF] p-4 text-left hover:border-[#24211E]"
        >
          <Database className="mt-0.5 h-4 w-4 text-[#7C6035]" aria-hidden="true" />
          <div>
            <p className="text-sm font-medium text-[#24211E]">Données & RDV client</p>
            <p className="mt-0.5 text-xs text-[#625A52]">
              Exporter JSON, importer ou réinitialiser proprement.
            </p>
          </div>
        </button>
      </div>

      {metrics.draftPagesCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D8D0C5] bg-[#FFFFFF] px-5 py-3.5 text-xs">
          <span className="flex items-center gap-2 text-[#24211E]">
            <Sparkles className="h-4 w-4 text-[#7C6035]" aria-hidden="true" />
            <span>
              Vous avez <strong>{metrics.draftPagesCount}</strong> page(s) CMS avec des
              modifications enregistrées en brouillon non encore publiées.
            </span>
          </span>
          <button
            type="button"
            onClick={() => onNavigate('cms')}
            className="font-medium text-[#7C6035] underline underline-offset-4 hover:text-[#24211E]"
          >
            Prévisualiser ou publier
          </button>
        </div>
      )}
    </div>
  );
};
