import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Check, Info } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { useLpbStore } from '../store/LpbStoreContext';
import { formatMadFromCents, formatShortDate } from '../utils/format';
import { FULFILLMENT_MODE_LABELS } from '../utils/fulfillment';
import { AnimatedDivider, AnimatedSection, LPB_EASE, RevealText } from '../components/motion';

export const OrderConfirmedPage: React.FC = () => {
  const { state, getOrderById } = useLpbStore();
  const [searchParams] = useSearchParams();
  const prefersReduced = useReducedMotion();

  const refParam = searchParams.get('ref');
  const order = (refParam && getOrderById(refParam)) || state.demoOrders[0];

  if (!order) {
    return (
      <div className="bg-[#FAF9F6] py-16 sm:py-24">
        <div className="mx-auto max-w-[780px] px-4 text-center sm:px-6">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#7C6035]">
            Suivi de commande démo
          </p>
          <h1 className="mt-3 font-serif text-4xl font-normal text-[#24211E]">
            Aucune confirmation récente trouvée
          </h1>
          <p className="mt-3 text-sm text-[#625A52]">
            Votre navigateur ne contient pas encore de commande enregistrée pour cette session.
          </p>
          <Link
            to="/e-shop"
            className="mt-7 inline-flex min-h-[46px] items-center justify-center bg-[#24211E] px-7 py-3 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
          >
            Parcourir l’E-Shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] py-12 sm:py-16 lg:py-24">
      <div className="mx-auto max-w-[880px] px-4 sm:px-6 lg:px-10">
        <AnimatedSection immediate className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 sm:p-10 lg:p-12">
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: LPB_EASE }}
            className="flex items-center gap-2.5 text-[#7C6035]"
          >
            <motion.span
              initial={prefersReduced ? { scale: 1 } : { scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.36, delay: 0.08, ease: LPB_EASE }}
              className="inline-flex h-7 w-7 items-center justify-center border border-[#B89D69] bg-[#FAF9F6]"
            >
              <Check className="h-4 w-4" aria-hidden="true" />
            </motion.span>
            <p className="text-xs font-semibold uppercase tracking-[0.14em]">
              Commande enregistrée
            </p>
          </motion.div>

          <RevealText
            as="h1"
            immediate
            delay={0.1}
            className="mt-4 font-serif text-4xl font-normal leading-tight text-[#24211E] sm:text-5xl"
          >
            Merci, {order.customerName}
          </RevealText>

          <motion.p
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.18, ease: LPB_EASE }}
            className="mt-3 text-sm text-[#625A52]"
          >
            Référence de démonstration :{' '}
            <strong className="tabular-price font-semibold text-[#24211E]">{order.id}</strong> ·
            Enregistrée le {formatShortDate(order.createdAt)}
          </motion.p>

          {/* Mention discrète de simulation */}
          <div className="mt-6 flex items-start gap-3 border border-[#D8D0C5] bg-[#F4F1EA] p-4 text-xs leading-relaxed text-[#625A52]">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]" aria-hidden="true" />
            <p>
              <strong className="font-medium text-[#24211E]">Confirmation simulée :</strong> cette
              commande est enregistrée uniquement dans le stockage local de votre navigateur pour la
              présentation. Aucun e-mail ni paiement réel n’est envoyé, et aucune commande n’est
              transmise à la boutique.
            </p>
          </div>

          {/* Détails réception & paiement */}
          <div className="mt-8">
            <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />
            <div className="grid grid-cols-1 gap-6 py-6 sm:grid-cols-2 text-sm">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                  Mode & créneau
                </p>
                <p className="mt-2 font-medium text-[#24211E]">
                  {FULFILLMENT_MODE_LABELS[order.fulfillmentMode].label}
                </p>
                <p className="mt-1 text-[#625A52]">
                  {order.pickupDate} · {order.pickupSlot}
                </p>
                {order.fulfillmentMode === 'livraison_rabat' ? (
                  <div className="mt-2 text-xs text-[#625A52]">
                    {order.deliveryZoneName && <p>Zone : {order.deliveryZoneName}</p>}
                    {order.deliveryAddress && <p>Adresse : {order.deliveryAddress}</p>}
                    {order.deliveryNote && <p>Note : {order.deliveryNote}</p>}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[#625A52]">
                    {state.settings.boutique.addressLine1}, {state.settings.boutique.addressLine2}
                  </p>
                )}
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                  Coordonnées & règlement
                </p>
                <p className="mt-2 font-medium text-[#24211E]">{order.customerName}</p>
                <p className="mt-0.5 text-[#625A52]">{order.customerPhone}</p>
                {order.customerEmail && <p className="text-[#625A52]">{order.customerEmail}</p>}
                <p className="mt-3 text-xs font-medium text-[#7C6035]">{order.paymentMethod}</p>
              </div>
            </div>
            <AnimatedDivider delay={0.1} className="h-px w-full bg-[#D8D0C5]" />
          </div>

          {/* Produits commandés */}
          <div className="mt-7">
            <h2 className="font-serif text-2xl font-normal text-[#24211E]">
              Créations sélectionnées ({order.itemCount})
            </h2>
            <ul className="mt-4 divide-y divide-[#D8D0C5]/80 border-y border-[#D8D0C5]/80">
              {order.items.map((item) => (
                <li
                  key={`${item.productId}-${item.variantId}`}
                  className="flex items-center justify-between gap-4 py-3.5 text-sm"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    {item.imageUrl && (
                      <img
                        src={item.imageUrl}
                        alt={item.productTitle}
                        referrerPolicy="no-referrer"
                        className="h-14 w-12 shrink-0 object-cover bg-[#F4F1EA]"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[#24211E]">{item.productTitle}</p>
                      <p className="text-xs text-[#625A52]">
                        {item.variantLabel} · {item.quantity} ×{' '}
                        {formatMadFromCents(item.unitPriceCents)}
                      </p>
                    </div>
                  </div>
                  <span className="tabular-price shrink-0 font-semibold text-[#24211E]">
                    {formatMadFromCents(item.lineTotalCents)}
                  </span>
                </li>
              ))}
            </ul>

            <dl className="mt-5 space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#625A52]">Sous-total</dt>
                <dd className="tabular-price text-[#24211E]">
                  {formatMadFromCents(order.subtotalCents)}
                </dd>
              </div>
              {order.discountCents > 0 && (
                <div className="flex justify-between text-[#7C6035]">
                  <dt>{order.discountLabel || 'Remise'}</dt>
                  <dd className="tabular-price">− {formatMadFromCents(order.discountCents)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-[#625A52]">Frais</dt>
                <dd className="tabular-price text-[#24211E]">
                  {order.feeCents === 0 ? 'Offert' : formatMadFromCents(order.feeCents)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-[#D8D0C5] pt-3 text-base font-semibold text-[#24211E]">
                <dt>Total à régler à la réception</dt>
                <dd className="tabular-price">{formatMadFromCents(order.totalCents)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <Link
              to="/e-shop"
              className="inline-flex min-h-[46px] items-center justify-center bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
            >
              Retourner à l’E-Shop
            </Link>
            <Link
              to="/admin"
              className="inline-flex min-h-[46px] items-center justify-center border border-[#746A60] bg-[#FAF9F6] px-6 py-3 text-sm font-medium text-[#24211E] hover:bg-[#F4F1EA] transition-colors"
            >
              Voir la commande dans l’ADMIN démo
            </Link>
          </div>
        </AnimatedSection>
      </div>
    </div>
  );
};
