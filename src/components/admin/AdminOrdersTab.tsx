import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Columns3, Eye, List, Search, X } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useLpbStore } from '../../store/LpbStoreContext';
import {
  DemoOrderRecord,
  OrderFulfillmentStatus,
  OrderLifecycleStatus,
  OrderPaymentStatus,
} from '../../types/lpb';
import { formatMadFromCents, formatShortDate } from '../../utils/format';
import { AnimatedModal, LPB_EASE } from '../motion';

interface AdminOrdersTabProps {
  onNotify: (message: string, type?: 'success' | 'error') => void;
}

const ORDER_STATUS_LABELS: Record<OrderLifecycleStatus, string> = {
  nouvelle: 'Nouvelle',
  confirmee: 'Confirmée',
  cloturee: 'Clôturée',
  annulee: 'Annulée',
};

const FULFILLMENT_STATUS_LABELS: Record<OrderFulfillmentStatus, string> = {
  a_preparer: 'À préparer',
  en_preparation: 'En préparation',
  prete: 'Prête (comptoir / départ)',
  remise_ou_livree: 'Remise / Livrée',
};

const PAYMENT_STATUS_LABELS: Record<OrderPaymentStatus, string> = {
  en_attente_reception: 'En attente (à la réception)',
  payee_a_la_reception: 'Payée à la réception',
  non_applicable: 'Non applicable (annulée)',
};

const KANBAN_COLUMNS: { id: OrderFulfillmentStatus; title: string; subtitle: string }[] = [
  { id: 'a_preparer', title: 'À préparer', subtitle: 'Commandes reçues à lancer en atelier' },
  { id: 'en_preparation', title: 'En préparation', subtitle: 'Montage, cuisson ou conditionnement' },
  { id: 'prete', title: 'Prête', subtitle: 'En attente de retrait ou de tournée' },
  { id: 'remise_ou_livree', title: 'Remise / Livrée', subtitle: 'Remise effectuée au client' },
];

export const AdminOrdersTab: React.FC<AdminOrdersTabProps> = ({ onNotify }) => {
  const { state, updateOrderStatuses } = useLpbStore();
  const prefersReduced = useReducedMotion();

  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [search, setSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | OrderLifecycleStatus>('all');
  const [paymentFilter, setPaymentFilter] = useState<'all' | OrderPaymentStatus>('all');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);

  const selectedOrder: DemoOrderRecord | undefined = useMemo(
    () => state.demoOrders.find((o) => o.id === selectedOrderId),
    [state.demoOrders, selectedOrderId]
  );

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.demoOrders.filter((order) => {
      if (orderStatusFilter !== 'all' && order.orderStatus !== orderStatusFilter) return false;
      if (paymentFilter !== 'all' && order.paymentStatus !== paymentFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q)
      );
    });
  }, [state.demoOrders, search, orderStatusFilter, paymentFilter]);

  const handleStatusUpdate = (
    orderId: string,
    patch: Partial<{
      orderStatus: OrderLifecycleStatus;
      fulfillmentStatus: OrderFulfillmentStatus;
      paymentStatus: OrderPaymentStatus;
      internalNotes: string;
    }>,
    label: string
  ) => {
    updateOrderStatuses(orderId, patch);
    onNotify(`${orderId} : ${label} mis à jour dans localStorage.`);
  };

  return (
    <div className="space-y-6">
      {/* Rappel règle métier : 3 statuts strictement dissociés */}
      <div className="border border-[#D8D0C5] bg-[#F4F1EA] px-4 py-3 text-xs text-[#24211E]">
        <strong>Règle métier respectée :</strong> les statuts{' '}
        <span className="font-medium text-[#7C6035]">Commande</span>,{' '}
        <span className="font-medium text-[#7C6035]">Préparation / Livraison</span> et{' '}
        <span className="font-medium text-[#7C6035]">Paiement à la réception</span> sont gérés
        indépendamment — une commande « prête » ou « livrée » n’est jamais considérée « payée »
        automatiquement.
      </div>

      {/* Barre de contrôle : vue Liste / Kanban + filtres */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-[#D8D0C5] bg-[#FFFFFF] p-4">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <div className="relative min-w-[220px] flex-1 max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#625A52]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Référence, nom ou téléphone…"
              className="min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] pl-9 pr-3 text-sm"
            />
          </div>

          <select
            aria-label="Filtrer par statut de commande"
            value={orderStatusFilter}
            onChange={(e) =>
              setOrderStatusFilter(e.target.value as 'all' | OrderLifecycleStatus)
            }
            className="min-h-[40px] border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
          >
            <option value="all">Statut commande : Tous</option>
            {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>

          <select
            aria-label="Filtrer par statut de paiement"
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value as 'all' | OrderPaymentStatus)}
            className="min-h-[40px] border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
          >
            <option value="all">Paiement : Tous</option>
            {Object.entries(PAYMENT_STATUS_LABELS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>

        <div className="inline-flex border border-[#746A60]" role="group" aria-label="Mode d’affichage">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            className={`inline-flex min-h-[38px] items-center gap-1.5 px-3.5 text-xs font-medium ${
              viewMode === 'list'
                ? 'bg-[#24211E] text-[#FAF9F6]'
                : 'bg-[#FFFFFF] text-[#24211E] hover:bg-[#F4F1EA]'
            }`}
          >
            <List className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Liste</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('kanban')}
            aria-pressed={viewMode === 'kanban'}
            className={`inline-flex min-h-[38px] items-center gap-1.5 border-l border-[#746A60] px-3.5 text-xs font-medium ${
              viewMode === 'kanban'
                ? 'bg-[#24211E] text-[#FAF9F6]'
                : 'bg-[#FFFFFF] text-[#24211E] hover:bg-[#F4F1EA]'
            }`}
          >
            <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kanban préparation</span>
          </button>
        </div>
      </div>

      {/* Vue Liste */}
      {viewMode === 'list' && (
        <div className="border border-[#D8D0C5] bg-[#FFFFFF]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#D8D0C5] bg-[#F4F1EA] text-[#7C6035]">
                  <th className="py-3 pl-4 pr-3 font-semibold">Référence</th>
                  <th className="py-3 px-3 font-semibold">Client & mode</th>
                  <th className="py-3 px-3 font-semibold">Date & créneau</th>
                  <th className="py-3 px-3 font-semibold">Statut commande</th>
                  <th className="py-3 px-3 font-semibold">Préparation / Livraison</th>
                  <th className="py-3 px-3 font-semibold">Paiement (réception)</th>
                  <th className="py-3 px-3 text-right font-semibold">Total MAD</th>
                  <th className="py-3 pl-3 pr-4 text-right font-semibold">Fiche</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#D8D0C5]/80">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF9F6]/70">
                    <td className="py-3 pl-4 pr-3">
                      <p className="font-semibold text-[#24211E]">{order.id}</p>
                      <p className="text-[11px] text-[#625A52]">
                        {formatShortDate(order.createdAt)}
                        {order.isSampleData ? ' · Exemple simulé' : ''}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <p className="font-medium text-[#24211E]">{order.customerName}</p>
                      <p className="text-[11px] text-[#625A52]">
                        {order.fulfillmentMode === 'retrait_boutique'
                          ? 'Retrait boutique'
                          : `Livraison (${order.deliveryZoneName || 'Rabat'})`}
                      </p>
                    </td>
                    <td className="py-3 px-3 text-[#625A52]">
                      <p className="text-[#24211E]">{order.pickupDate}</p>
                      <p className="text-[11px]">{order.pickupSlot}</p>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        aria-label={`Statut de commande de ${order.id}`}
                        value={order.orderStatus}
                        onChange={(e) =>
                          handleStatusUpdate(
                            order.id,
                            { orderStatus: e.target.value as OrderLifecycleStatus },
                            'statut de commande'
                          )
                        }
                        className="min-h-[34px] border border-[#746A60] bg-[#FAF9F6] px-2 text-xs text-[#24211E]"
                      >
                        {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        aria-label={`Statut de préparation de ${order.id}`}
                        value={order.fulfillmentStatus}
                        onChange={(e) =>
                          handleStatusUpdate(
                            order.id,
                            { fulfillmentStatus: e.target.value as OrderFulfillmentStatus },
                            'statut de préparation/livraison'
                          )
                        }
                        className="min-h-[34px] border border-[#746A60] bg-[#FAF9F6] px-2 text-xs text-[#24211E]"
                      >
                        {Object.entries(FULFILLMENT_STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        aria-label={`Statut de paiement de ${order.id}`}
                        value={order.paymentStatus}
                        onChange={(e) =>
                          handleStatusUpdate(
                            order.id,
                            { paymentStatus: e.target.value as OrderPaymentStatus },
                            'statut de paiement'
                          )
                        }
                        className="min-h-[34px] border border-[#746A60] bg-[#FAF9F6] px-2 text-xs text-[#24211E]"
                      >
                        {Object.entries(PAYMENT_STATUS_LABELS).map(([k, v]) => (
                          <option key={k} value={k}>
                            {v}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="tabular-price py-3 px-3 text-right font-semibold text-[#24211E]">
                      {formatMadFromCents(order.totalCents)}
                    </td>
                    <td className="py-3 pl-3 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="inline-flex min-h-[32px] items-center gap-1 border border-[#746A60] bg-[#FFFFFF] px-2.5 text-[11px] font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6]"
                      >
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Ouvrir</span>
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-sm text-[#625A52]">
                      Aucune commande trouvée.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Vue Kanban de préparation */}
      {viewMode === 'kanban' && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {KANBAN_COLUMNS.map((col) => {
            const colOrders = filteredOrders.filter(
              (o) => o.fulfillmentStatus === col.id && o.orderStatus !== 'annulee'
            );
            return (
              <div
                key={col.id}
                className="flex flex-col border border-[#D8D0C5] bg-[#F4F1EA]/75 p-4"
              >
                <div className="flex items-center justify-between border-b border-[#D8D0C5] pb-3">
                  <div>
                    <h3 className="font-serif text-xl font-medium text-[#24211E]">{col.title}</h3>
                    <p className="text-[11px] text-[#625A52]">{col.subtitle}</p>
                  </div>
                  <span className="tabular-price inline-flex h-7 min-w-[28px] items-center justify-center border border-[#D8D0C5] bg-[#FFFFFF] px-2 text-xs font-semibold text-[#7C6035]">
                    {colOrders.length}
                  </span>
                </div>

                <div className="mt-3 space-y-3">
                  {colOrders.length === 0 ? (
                    <p className="py-6 text-center text-xs text-[#625A52]">
                      Aucune commande à cette étape.
                    </p>
                  ) : (
                    colOrders.map((order) => (
                      <motion.article
                        key={order.id}
                        layout={prefersReduced ? false : 'position'}
                        transition={{ duration: 0.22, ease: LPB_EASE }}
                        className="border border-[#D8D0C5] bg-[#FFFFFF] p-3.5 text-xs space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="font-semibold text-[#24211E]">{order.id}</p>
                            <p className="text-[#625A52]">{order.customerName}</p>
                          </div>
                          <span className="tabular-price font-semibold text-[#7C6035]">
                            {formatMadFromCents(order.totalCents)}
                          </span>
                        </div>

                        <div className="border-t border-[#D8D0C5]/70 pt-2 text-[11px] text-[#625A52] space-y-0.5">
                          <p>
                            {order.fulfillmentMode === 'retrait_boutique'
                              ? 'Retrait boutique'
                              : `Livraison · ${order.deliveryZoneName || 'Rabat'}`}
                          </p>
                          <p className="text-[#24211E]">
                            {order.pickupDate} · {order.pickupSlot}
                          </p>
                          <p>
                            {order.itemCount} article{order.itemCount > 1 ? 's' : ''} ·{' '}
                            <span className="font-medium text-[#7C6035]">
                              {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                            </span>
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-2 pt-1">
                          <select
                            aria-label={`Déplacer ${order.id} dans le Kanban`}
                            value={order.fulfillmentStatus}
                            onChange={(e) =>
                              handleStatusUpdate(
                                order.id,
                                { fulfillmentStatus: e.target.value as OrderFulfillmentStatus },
                                'étape de préparation'
                              )
                            }
                            className="min-h-[32px] flex-1 border border-[#746A60] bg-[#FAF9F6] px-2 text-[11px]"
                          >
                            {Object.entries(FULFILLMENT_STATUS_LABELS).map(([k, v]) => (
                              <option key={k} value={k}>
                                {v}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => setSelectedOrderId(order.id)}
                            className="min-h-[32px] border border-[#D8D0C5] px-2.5 text-[11px] font-medium text-[#24211E] hover:border-[#24211E]"
                          >
                            Fiche
                          </button>
                        </div>
                      </motion.article>
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Fiche détaillée de commande (Slide-over) */}
      <AnimatedModal
        open={Boolean(selectedOrder)}
        onClose={() => setSelectedOrderId(null)}
        variant="right-drawer"
        ariaLabel={selectedOrder ? `Fiche commande ${selectedOrder.id}` : 'Fiche commande'}
        zIndexClass="z-40"
        containerClassName="flex justify-end"
        backdropClassName="bg-[#24211E]/45 backdrop-blur-[1px]"
        panelClassName="relative z-10 flex h-full w-full max-w-[560px] flex-col border-l border-[#D8D0C5] bg-[#FAF9F6] shadow-2xl"
      >
        {selectedOrder && (
          <aside className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b border-[#D8D0C5] bg-[#FFFFFF] px-6 py-4">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                  Fiche commande simulée {selectedOrder.isSampleData ? '· Exemple' : ''}
                </p>
                <h3 className="font-serif text-2xl font-normal text-[#24211E]">
                  {selectedOrder.id}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderId(null)}
                aria-label="Fermer la fiche commande"
                className="inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C5] text-[#24211E]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6 text-sm">
              {/* 3 statuts strictement dissociés */}
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-4 space-y-4">
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                  Gestion indépendante des 3 statuts
                </h4>

                <div className="grid grid-cols-1 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[#24211E]">
                      1. Statut de commande
                    </label>
                    <select
                      value={selectedOrder.orderStatus}
                      onChange={(e) =>
                        handleStatusUpdate(
                          selectedOrder.id,
                          { orderStatus: e.target.value as OrderLifecycleStatus },
                          'statut de commande'
                        )
                      }
                      className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
                    >
                      {Object.entries(ORDER_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#24211E]">
                      2. Statut de préparation / livraison
                    </label>
                    <select
                      value={selectedOrder.fulfillmentStatus}
                      onChange={(e) =>
                        handleStatusUpdate(
                          selectedOrder.id,
                          { fulfillmentStatus: e.target.value as OrderFulfillmentStatus },
                          'statut de préparation/livraison'
                        )
                      }
                      className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
                    >
                      {Object.entries(FULFILLMENT_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#24211E]">
                      3. Statut de paiement (paiement à la réception uniquement)
                    </label>
                    <select
                      value={selectedOrder.paymentStatus}
                      onChange={(e) =>
                        handleStatusUpdate(
                          selectedOrder.id,
                          { paymentStatus: e.target.value as OrderPaymentStatus },
                          'statut de paiement'
                        )
                      }
                      className="mt-1 min-h-[40px] w-full border border-[#746A60] bg-[#FAF9F6] px-3 text-xs"
                    >
                      {Object.entries(PAYMENT_STATUS_LABELS).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Coordonnées & logistique */}
              <div className="grid grid-cols-1 gap-4 border border-[#D8D0C5] bg-[#FFFFFF] p-4 text-xs sm:grid-cols-2">
                <div>
                  <p className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                    Coordonnées invité (fictives)
                  </p>
                  <p className="mt-1.5 font-medium text-[#24211E]">{selectedOrder.customerName}</p>
                  <p className="text-[#625A52]">{selectedOrder.customerPhone}</p>
                  {selectedOrder.customerEmail && (
                    <p className="text-[#625A52]">{selectedOrder.customerEmail}</p>
                  )}
                </div>
                <div>
                  <p className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                    Réception & créneau
                  </p>
                  <p className="mt-1.5 font-medium text-[#24211E]">
                    {selectedOrder.fulfillmentMode === 'retrait_boutique'
                      ? 'Retrait en boutique (Rabat)'
                      : `Livraison · ${selectedOrder.deliveryZoneName || 'Rabat'}`}
                  </p>
                  <p className="text-[#625A52]">
                    {selectedOrder.pickupDate} · {selectedOrder.pickupSlot}
                  </p>
                  {selectedOrder.deliveryAddress && (
                    <p className="mt-1 text-[#24211E]">{selectedOrder.deliveryAddress}</p>
                  )}
                  {selectedOrder.deliveryNote && (
                    <p className="mt-0.5 italic text-[#625A52]">{selectedOrder.deliveryNote}</p>
                  )}
                </div>
              </div>

              {/* Articles & totaux */}
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-4">
                <h4 className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                  Articles ({selectedOrder.itemCount})
                </h4>
                <ul className="mt-3 divide-y divide-[#D8D0C5]/70 text-xs">
                  {selectedOrder.items.map((line) => (
                    <li
                      key={`${line.productId}-${line.variantId}`}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <div>
                        <p className="font-medium text-[#24211E]">
                          {line.quantity} × {line.productTitle}
                        </p>
                        <p className="text-[#625A52]">{line.variantLabel}</p>
                      </div>
                      <span className="tabular-price font-medium text-[#24211E]">
                        {formatMadFromCents(line.lineTotalCents)}
                      </span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-3 space-y-1.5 border-t border-[#D8D0C5] pt-3 text-xs">
                  <div className="flex justify-between text-[#625A52]">
                    <dt>Sous-total</dt>
                    <dd className="tabular-price">{formatMadFromCents(selectedOrder.subtotalCents)}</dd>
                  </div>
                  {selectedOrder.discountCents > 0 && (
                    <div className="flex justify-between text-[#7C6035]">
                      <dt>{selectedOrder.discountLabel || 'Remise'}</dt>
                      <dd className="tabular-price">
                        -{formatMadFromCents(selectedOrder.discountCents)}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between text-[#625A52]">
                    <dt>Frais de réception</dt>
                    <dd className="tabular-price">
                      {selectedOrder.feeCents === 0
                        ? 'Offerts'
                        : formatMadFromCents(selectedOrder.feeCents)}
                    </dd>
                  </div>
                  <div className="flex justify-between border-t border-[#D8D0C5] pt-2 text-sm font-semibold text-[#24211E]">
                    <dt>Total à régler à la réception</dt>
                    <dd className="tabular-price">{formatMadFromCents(selectedOrder.totalCents)}</dd>
                  </div>
                </dl>
              </div>

              {/* Notes internes */}
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-4">
                <label className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                  Notes internes atelier
                </label>
                <textarea
                  rows={3}
                  value={selectedOrder.internalNotes || ''}
                  onChange={(e) =>
                    updateOrderStatuses(selectedOrder.id, { internalNotes: e.target.value })
                  }
                  placeholder="Consignes de préparation ou remarques internes…"
                  className="mt-2 w-full border border-[#746A60] bg-[#FAF9F6] p-3 text-xs text-[#24211E]"
                />
              </div>

              <div className="pt-1">
                <Link
                  to={`/commande/confirmee?ref=${encodeURIComponent(selectedOrder.id)}`}
                  className="inline-flex min-h-[40px] items-center border border-[#746A60] bg-[#FFFFFF] px-4 text-xs font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6]"
                >
                  Ouvrir l’écran de confirmation client
                </Link>
              </div>
            </div>
          </aside>
        )}
      </AnimatedModal>
    </div>
  );
};
