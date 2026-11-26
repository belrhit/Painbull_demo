import React, { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Minus, Plus, Trash2, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLpbStore } from '../../store/LpbStoreContext';
import { formatMadFromCents } from '../../utils/format';
import { evaluateCartCompatibility } from '../../utils/fulfillment';
import { AnimatedModal, LPB_EASE } from '../motion';

export const CartDrawer: React.FC = () => {
  const {
    state,
    isCartOpen,
    setCartOpen,
    cartCount,
    updateCartQuantity,
    removeFromCart,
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

  useEffect(() => {
    if (!isCartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCartOpen(false);
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isCartOpen, setCartOpen]);

  return (
    <AnimatedModal
      open={isCartOpen}
      onClose={() => setCartOpen(false)}
      variant="right-drawer"
      ariaLabel="Votre panier LE PAIN BUL"
      panelClassName="fixed inset-y-0 right-0 flex w-full max-w-[440px] flex-col border-l border-[#D8D0C5] bg-[#FAF9F6] shadow-2xl"
    >
      <div className="flex items-center justify-between border-b border-[#D8D0C5] px-6 py-5">
        <div>
          <h2 className="font-serif text-2xl font-medium text-[#24211E]">Votre panier</h2>
          <p className="text-xs text-[#625A52]">
            {cartCount === 0
              ? 'Aucune création sélectionnée'
              : `${cartCount} création${cartCount > 1 ? 's' : ''} en attente de validation`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCartOpen(false)}
          className="inline-flex h-11 w-11 items-center justify-center text-[#24211E] hover:text-[#7C6035] transition-colors"
          aria-label="Fermer le panier"
        >
          <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-6">
        {compatibility.lines.length === 0 ? (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: LPB_EASE }}
            className="flex h-full flex-col items-center justify-center py-12 text-center"
          >
            <p className="font-serif text-2xl text-[#24211E]">Votre sélection est vide</p>
            <p className="mt-2 max-w-[28ch] text-sm text-[#625A52]">
              Parcourez l’E-Shop pour découvrir nos pâtisseries, viennoiseries, chocolats et
              gâteaux à partager.
            </p>
            <Link
              to="/e-shop"
              onClick={() => setCartOpen(false)}
              className="mt-6 inline-flex min-h-[44px] items-center justify-center bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
            >
              Découvrir l’E-Shop
            </Link>
          </motion.div>
        ) : (
          <>
            {!compatibility.isCompatible && compatibility.issues.length > 0 && (
              <div className="mb-5 flex items-start gap-2.5 border border-[#B89D69] bg-[#F4F1EA] p-3.5 text-xs text-[#24211E]">
                <AlertCircle
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-semibold">Compatibilité de commande requise</p>
                  <p className="mt-1 leading-relaxed text-[#625A52]">
                    {compatibility.issues[0]}
                  </p>
                </div>
              </div>
            )}

            <ul className="divide-y divide-[#D8D0C5]">
              <AnimatePresence initial={false} mode="popLayout">
                {compatibility.lines.map((line) => {
                  const thumb = line.product.images[0];
                  return (
                    <motion.li
                      key={`${line.item.productId}-${line.item.variantId}`}
                      layout={!prefersReduced}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: 24 }}
                      transition={{ duration: prefersReduced ? 0.01 : 0.25, ease: LPB_EASE }}
                      className="flex gap-4 py-5 first:pt-0"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setCartOpen(false);
                          openProductModal(line.product.id);
                        }}
                        aria-label={`Voir la fiche de ${line.product.title}`}
                        className="group h-24 w-20 shrink-0 overflow-hidden border border-[#D8D0C5]/70 bg-[#F4F1EA]"
                      >
                        <img
                          src={thumb?.url || ''}
                          alt={thumb?.alt || line.product.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </button>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                setCartOpen(false);
                                openProductModal(line.product.id);
                              }}
                              className="block truncate text-left text-sm font-medium text-[#24211E] hover:text-[#7C6035] transition-colors"
                            >
                              {line.product.title}
                            </button>
                            <p className="mt-0.5 text-xs text-[#625A52]">{line.variant.label}</p>
                            <p className="mt-0.5 tabular-price text-[11px] text-[#7C6035]">
                              {formatMadFromCents(line.unitPriceCents)} / unité
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              removeFromCart(line.item.productId, line.item.variantId)
                            }
                            className="p-1 text-[#625A52] hover:text-[#24211E] transition-colors"
                            aria-label={`Retirer ${line.product.title}`}
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                          </button>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-3">
                          <div className="inline-flex items-center border border-[#746A60] bg-[#FFFFFF]">
                            <button
                              type="button"
                              onClick={() =>
                                updateCartQuantity(
                                  line.item.productId,
                                  line.item.variantId,
                                  line.item.quantity - 1
                                )
                              }
                              className="inline-flex h-8 w-8 items-center justify-center text-[#24211E] hover:bg-[#F4F1EA] transition-colors"
                              aria-label="Diminuer la quantité"
                            >
                              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <motion.span
                              key={line.item.quantity}
                              initial={prefersReduced ? false : { scale: 0.88, opacity: 0.6 }}
                              animate={{ scale: 1, opacity: 1 }}
                              transition={{ duration: 0.18, ease: LPB_EASE }}
                              className="tabular-price min-w-[28px] text-center text-xs font-medium text-[#24211E]"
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
                              className="inline-flex h-8 w-8 items-center justify-center text-[#24211E] hover:bg-[#F4F1EA] transition-colors"
                              aria-label="Augmenter la quantité"
                            >
                              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>

                          <motion.span
                            key={line.lineTotalCents}
                            initial={prefersReduced ? false : { opacity: 0.5 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.2 }}
                            className="tabular-price text-sm font-semibold text-[#24211E]"
                          >
                            {formatMadFromCents(line.lineTotalCents)}
                          </motion.span>
                        </div>
                      </div>
                    </motion.li>
                  );
                })}
              </AnimatePresence>
            </ul>
          </>
        )}
      </div>

      {compatibility.lines.length > 0 && (
        <div className="border-t border-[#D8D0C5] bg-[#FFFFFF] px-6 py-5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[#625A52]">Total estimé</span>
            <motion.span
              key={compatibility.totalCents}
              initial={prefersReduced ? false : { opacity: 0.55, y: -2 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.22, ease: LPB_EASE }}
              className="tabular-price text-base font-semibold text-[#24211E]"
            >
              {formatMadFromCents(compatibility.totalCents)}
            </motion.span>
          </div>
          <p className="mt-1.5 text-xs text-[#625A52]">
            Paiement à la réception uniquement · Choix du mode, de la date et du créneau à l’étape
            suivante.
          </p>
          <div className="mt-5 flex flex-col gap-2.5">
            {compatibility.isCompatible ? (
              <Link
                to="/commander"
                onClick={() => setCartOpen(false)}
                className="inline-flex min-h-[46px] w-full items-center justify-center bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
              >
                Passer commande
              </Link>
            ) : (
              <Link
                to="/panier"
                onClick={() => setCartOpen(false)}
                className="inline-flex min-h-[46px] w-full items-center justify-center bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
              >
                Vérifier la compatibilité du panier
              </Link>
            )}
            <Link
              to="/panier"
              onClick={() => setCartOpen(false)}
              className="inline-flex min-h-[42px] w-full items-center justify-center border border-[#746A60] bg-[#FAF9F6] px-6 py-2.5 text-sm font-medium text-[#24211E] hover:bg-[#F4F1EA] transition-colors"
            >
              Voir le panier détaillé
            </Link>
          </div>
        </div>
      )}
    </AnimatedModal>
  );
};
