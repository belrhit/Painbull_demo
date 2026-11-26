import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, ArrowRight, Clock, Minus, Plus, Trash2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLpbStore } from '../store/LpbStoreContext';
import { formatLeadTime, formatMadFromCents } from '../utils/format';
import {
  evaluateCartCompatibility,
  FULFILLMENT_MODE_LABELS,
  summarizeFulfillmentWindow,
} from '../utils/fulfillment';
import { AnimatedDivider, AnimatedSection, LPB_EASE, RevealText } from '../components/motion';

export const CartPage: React.FC = () => {
  const {
    state,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    openProductModal,
  } = useLpbStore();
  const prefersReduced = useReducedMotion();

  const compatibility = useMemo(
    () =>
      evaluateCartCompatibility(
        state.cart,
        state.products,
        state.settings.fulfillment
      ),
    [state.cart, state.products, state.settings.fulfillment]
  );

  return (
    <div className="bg-[#FAF9F6] py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <AnimatedSection immediate className="flex flex-col justify-between gap-4 pb-7 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
              Votre sélection · Rabat
            </p>
            <RevealText
              as="h1"
              immediate
              delay={0.04}
              className="mt-2 font-serif text-4xl font-normal text-[#24211E] sm:text-5xl"
            >
              Votre panier
            </RevealText>
          </div>

          {compatibility.lines.length > 0 && (
            <button
              type="button"
              onClick={clearCart}
              className="lpb-link-underline self-start text-xs font-medium text-[#625A52] hover:text-[#24211E] sm:self-end"
            >
              Vider le panier
            </button>
          )}
        </AnimatedSection>

        <AnimatedDivider className="h-px w-full bg-[#D8D0C5]" />

        {compatibility.lines.length === 0 ? (
          <AnimatedSection immediate className="mt-10 border border-[#D8D0C5] bg-[#FFFFFF] p-10 text-center sm:p-16">
            <h2 className="font-serif text-3xl font-normal text-[#24211E]">
              Votre panier est actuellement vide
            </h2>
            <p className="mx-auto mt-2.5 max-w-md text-sm text-[#625A52]">
              Explorez nos pâtisseries, viennoiseries, chocolats et gâteaux à partager pour
              composer votre sélection.
            </p>
            <Link
              to="/e-shop"
              className="mt-7 inline-flex min-h-[46px] items-center justify-center bg-[#24211E] px-7 py-3 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
            >
              Découvrir l’E-Shop
            </Link>
          </AnimatedSection>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Liste détaillée des articles */}
            <div className="space-y-6 lg:col-span-7">
              {!compatibility.isCompatible && compatibility.issues.length > 0 && (
                <div
                  role="alert"
                  className="border border-[#B89D69] bg-[#F4F1EA] p-5 sm:p-6"
                >
                  <div className="flex items-start gap-3">
                    <AlertCircle
                      className="mt-0.5 h-5 w-5 shrink-0 text-[#7C6035]"
                      aria-hidden="true"
                    />
                    <div className="flex-1">
                      <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                        Ces produits ne peuvent pas être commandés ensemble
                      </h2>
                      <ul className="mt-2.5 space-y-2 text-sm leading-relaxed text-[#625A52]">
                        {compatibility.issues.map((issue, idx) => (
                          <li key={idx}>{issue}</li>
                        ))}
                      </ul>
                      <p className="mt-3 text-xs font-medium text-[#24211E]">
                        Modifiez votre panier pour ne conserver que des créations partageant un
                        mode de réception, une date et un créneau compatibles.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="border border-[#D8D0C5] bg-[#FFFFFF]">
                <ul className="divide-y divide-[#D8D0C5]">
                  <AnimatePresence initial={false} mode="popLayout">
                    {compatibility.lines.map((line) => {
                      const thumb = line.product.images[0];
                      const isConflicting =
                        !compatibility.isCompatible &&
                        compatibility.conflictingProductIds.includes(line.product.id);

                      return (
                        <motion.li
                          key={`${line.item.productId}-${line.item.variantId}`}
                          layout={!prefersReduced}
                          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -20 }}
                          transition={{ duration: prefersReduced ? 0.01 : 0.25, ease: LPB_EASE }}
                          className={`p-5 sm:p-6 ${isConflicting ? 'bg-[#FAF9F6]' : ''}`}
                        >
                          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                            <div className="flex gap-4">
                              <button
                                type="button"
                                onClick={() => openProductModal(line.product.id)}
                                aria-label={`Voir la fiche de ${line.product.title}`}
                                className="group h-24 w-20 shrink-0 overflow-hidden border border-[#D8D0C5]/80 bg-[#F4F1EA]"
                              >
                                <img
                                  src={thumb?.url || ''}
                                  alt={thumb?.alt || line.product.title}
                                  referrerPolicy="no-referrer"
                                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                                />
                              </button>

                              <div className="min-w-0">
                                <button
                                  type="button"
                                  onClick={() => openProductModal(line.product.id)}
                                  className="text-left text-base font-medium text-[#24211E] hover:text-[#7C6035] transition-colors"
                                >
                                  {line.product.title}
                                </button>
                                <p className="mt-0.5 text-xs text-[#625A52]">
                                  Variante : {line.variant.label}
                                </p>
                                <p className="mt-1 tabular-price text-xs text-[#7C6035]">
                                  Prix unitaire : {formatMadFromCents(line.unitPriceCents)}
                                </p>
                                <p className="mt-1.5 text-[11px] text-[#625A52]">
                                  {summarizeFulfillmentWindow(line.product)} ·{' '}
                                  {formatLeadTime(line.product.preparationLeadHours)}
                                </p>
                                {!line.isLineOrderable && line.unavailableMessage && (
                                  <p className="mt-1.5 text-xs font-medium text-[#7C6035]">
                                    {line.unavailableMessage}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-3">
                              <motion.p
                                key={line.lineTotalCents}
                                initial={prefersReduced ? false : { opacity: 0.5 }}
                                animate={{ opacity: 1 }}
                                transition={{ duration: 0.2 }}
                                className="tabular-price text-base font-semibold text-[#24211E]"
                              >
                                {formatMadFromCents(line.lineTotalCents)}
                              </motion.p>

                              <div className="flex items-center gap-3">
                                <div className="inline-flex items-center border border-[#746A60] bg-[#FAF9F6]">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQuantity(
                                        line.item.productId,
                                        line.item.variantId,
                                        line.item.quantity - 1
                                      )
                                    }
                                    className="inline-flex h-9 w-9 items-center justify-center hover:bg-[#F4F1EA] transition-colors"
                                    aria-label={`Diminuer la quantité de ${line.product.title}`}
                                  >
                                    <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <motion.span
                                    key={line.item.quantity}
                                    initial={prefersReduced ? false : { scale: 0.88, opacity: 0.6 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ duration: 0.16, ease: LPB_EASE }}
                                    className="tabular-price min-w-[30px] text-center text-sm font-medium"
                                  >
                                    {line.item.quantity}
                                  </motion.span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      updateCartQuantity(
                                        line.item.productId,
                                        line.item.variantId,
                                        line.item.quantity + 1
                                      )
                                    }
                                    className="inline-flex h-9 w-9 items-center justify-center hover:bg-[#F4F1EA] transition-colors"
                                    aria-label={`Augmenter la quantité de ${line.product.title}`}
                                  >
                                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    removeFromCart(line.item.productId, line.item.variantId)
                                  }
                                  className="inline-flex h-9 items-center gap-1 border border-transparent px-2 text-xs text-[#625A52] hover:border-[#D8D0C5] hover:text-[#24211E] transition-colors"
                                  aria-label={`Supprimer ${line.product.title} du panier`}
                                >
                                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                                  <span className="sr-only sm:not-sr-only">Retirer</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </AnimatePresence>
                </ul>
              </div>
            </div>

            {/* Colonne récapitulatif & CTA vers /commander */}
            <div className="lg:col-span-5">
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 sm:p-8">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  Récapitulatif du panier
                </h2>

                <dl className="mt-5 space-y-2.5 border-y border-[#D8D0C5] py-5 text-sm">
                  <div className="flex items-center justify-between">
                    <dt className="text-[#625A52]">Sous-total articles</dt>
                    <motion.dd
                      key={compatibility.totalCents}
                      initial={prefersReduced ? false : { opacity: 0.5, y: -2 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.22, ease: LPB_EASE }}
                      className="tabular-price text-lg font-semibold text-[#24211E]"
                    >
                      {formatMadFromCents(compatibility.totalCents)}
                    </motion.dd>
                  </div>
                  <div className="flex items-center justify-between text-xs text-[#625A52]">
                    <dt>Délai minimal de préparation</dt>
                    <dd>{formatLeadTime(compatibility.requiredLeadHours)}</dd>
                  </div>
                  {compatibility.isCompatible && (
                    <div className="flex items-start justify-between gap-3 text-xs text-[#625A52]">
                      <dt>Modes compatibles</dt>
                      <dd className="text-right font-medium text-[#24211E]">
                        {compatibility.commonModes
                          .map((m) => FULFILLMENT_MODE_LABELS[m].label)
                          .join(' · ')}
                      </dd>
                    </div>
                  )}
                </dl>

                {compatibility.isCompatible ? (
                  <div className="mt-6 space-y-4">
                    <p className="text-xs leading-relaxed text-[#625A52]">
                      À l’étape suivante, sélectionnez votre mode de réception, votre date, votre
                      créneau et vos coordonnées. Paiement à la réception uniquement.
                    </p>

                    <Link
                      to="/commander"
                      className="group inline-flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#24211E] px-6 py-3.5 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
                    >
                      <span>Commander</span>
                      <ArrowRight className="lpb-icon-nudge h-4 w-4" aria-hidden="true" />
                    </Link>

                    <Link
                      to="/e-shop"
                      className="inline-flex min-h-[42px] w-full items-center justify-center border border-[#746A60] bg-[#FAF9F6] px-5 py-2 text-xs font-medium text-[#24211E] hover:bg-[#F4F1EA] transition-colors"
                    >
                      Continuer mes achats
                    </Link>
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    <div className="flex items-start gap-2.5 border border-[#D8D0C5] bg-[#FAF9F6] p-4 text-xs leading-relaxed text-[#625A52]">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]" aria-hidden="true" />
                      <p>
                        L’accès à la commande est suspendu tant que votre panier réunit des
                        créations incompatibles ou indisponibles.
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled
                      className="inline-flex min-h-[48px] w-full cursor-not-allowed items-center justify-center bg-[#D8D0C5] px-6 py-3.5 text-sm font-medium text-[#625A52]"
                    >
                      Commander (ajuster le panier)
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
