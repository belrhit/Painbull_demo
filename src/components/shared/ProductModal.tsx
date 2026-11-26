import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Check, Clock, Minus, Plus, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLpbStore } from '../../store/LpbStoreContext';
import {
  formatLeadTime,
  formatMadFromCents,
  getAvailabilityLabel,
} from '../../utils/format';
import { summarizeFulfillmentWindow } from '../../utils/fulfillment';
import { SmartImage } from './SmartImage';
import { LPB_EASE, LPB_EASE_EXIT } from '../motion';

export const ProductModal: React.FC = () => {
  const {
    state,
    activeProductModalId,
    closeProductModal,
    addToCart,
    setCartOpen,
    getProductById,
  } = useLpbStore();
  const prefersReduced = useReducedMotion();

  const product = activeProductModalId ? getProductById(activeProductModalId) : undefined;
  const category = product
    ? state.collections.find((c) => c.id === product.categoryId)
    : undefined;

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  // Initialiser les options sur la première variante disponible lors de l'ouverture
  useEffect(() => {
    if (!product) return;
    setActiveImageIdx(0);
    setQuantity(1);
    setConfirmationMessage(null);
    setJustAdded(false);
    setErrorMessage(null);

    const firstAvailable =
      product.variants.find((v) => v.available) || product.variants[0];
    if (firstAvailable && firstAvailable.options) {
      setSelectedOptions({ ...firstAvailable.options });
    } else {
      setSelectedOptions({});
    }
  }, [product]);

  // Réinitialiser l'état visuel court "Ajouté" sur le bouton
  useEffect(() => {
    if (!justAdded) return;
    const timer = window.setTimeout(() => setJustAdded(false), 1200);
    return () => window.clearTimeout(timer);
  }, [justAdded]);

  // Gestion du focus clavier (focus trap + Escape + blocage scroll + restauration du focus)
  useEffect(() => {
    if (!product) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 30);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeProductModal();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      // Restauration fiable du focus sur l'élément déclencheur
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        window.requestAnimationFrame(() => {
          previousFocusRef.current?.focus();
        });
      }
    };
  }, [product, closeProductModal]);

  const matchedVariant = useMemo(() => {
    if (!product) return undefined;
    if (!product.optionGroups || product.optionGroups.length === 0) {
      return product.variants[0];
    }
    return product.variants.find((variant) =>
      product.optionGroups!.every(
        (group) => variant.options[group.id] === selectedOptions[group.id]
      )
    );
  }, [product, selectedOptions]);

  // Vérifie si une valeur d'option est disponible en combinaison avec les autres choix courants
  const isOptionValueAvailable = (groupId: string, value: string): boolean => {
    if (!product) return false;
    if (product.availability === 'unavailable') return false;

    const candidateOptions = { ...selectedOptions, [groupId]: value };
    const exactMatch = product.variants.find((variant) =>
      (product.optionGroups || []).every(
        (g) => variant.options[g.id] === candidateOptions[g.id]
      )
    );
    if (exactMatch) return exactMatch.available;

    return product.variants.some(
      (variant) => variant.available && variant.options[groupId] === value
    );
  };

  const isProductUnavailable = product?.availability === 'unavailable';
  const isVariantUnavailable = !matchedVariant || !matchedVariant.available;
  const canAddToCart = Boolean(product && !isProductUnavailable && !isVariantUnavailable);

  const activePriceCents = matchedVariant
    ? matchedVariant.priceCents
    : product?.priceCents || 0;
  const totalLineCents = activePriceCents * quantity;
  const activeImage = product ? product.images[activeImageIdx] || product.images[0] : undefined;

  const handleSelectOption = (groupId: string, value: string) => {
    setSelectedOptions((prev) => ({ ...prev, [groupId]: value }));
    setConfirmationMessage(null);
    setJustAdded(false);
    setErrorMessage(null);
  };

  const handleAddToCart = () => {
    if (!product) return;
    if (!canAddToCart || !matchedVariant) {
      setErrorMessage(
        matchedVariant?.unavailableReason ||
          'Cette combinaison n’est pas disponible à la commande.'
      );
      return;
    }

    const result = addToCart(product.id, matchedVariant.id, quantity);
    if (!result.ok) {
      setErrorMessage(result.reason || 'Impossible d’ajouter cette création au panier.');
      return;
    }

    setErrorMessage(null);
    setJustAdded(true);
    setConfirmationMessage(
      `${quantity} × ${product.title} (${matchedVariant.label}) ajouté au panier.`
    );
  };

  return (
    <AnimatePresence>
      {product && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 lg:p-6"
        >
          {/* Voile d'arrière-plan fondu */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.22, ease: LPB_EASE_EXIT }}
            className="fixed inset-0 bg-[#24211E]/55 backdrop-blur-[2px]"
            onClick={closeProductModal}
            aria-hidden="true"
          />

          {/* Conteneur modale : fondu + léger scale 0.97 -> 1, scroll unifié sur mobile */}
          <motion.div
            ref={dialogRef}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.97, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 0.985, y: 6 }}
            transition={{ duration: prefersReduced ? 0.01 : 0.3, ease: LPB_EASE }}
            className="relative z-10 flex max-h-[95dvh] w-full max-w-[1040px] flex-col overflow-hidden border border-[#D8D0C5] bg-[#FAF9F6] shadow-2xl lg:max-h-[90dvh]"
          >
            {/* Bouton de fermeture toujours visible */}
            <button
              ref={closeButtonRef}
              type="button"
              onClick={closeProductModal}
              aria-label="Fermer la fiche produit"
              className="absolute right-3 top-3 z-30 inline-flex h-10 w-10 items-center justify-center border border-[#D8D0C5] bg-[#FAF9F6]/95 text-[#24211E] shadow-xs hover:border-[#24211E] hover:text-[#7C6035] transition-colors"
            >
              <X className="h-5 w-5" strokeWidth={1.75} aria-hidden="true" />
            </button>

            {/* Corps scrollable unifié sur mobile ; split 2 colonnes sur desktop */}
            <div className="flex-1 overflow-y-auto lg:grid lg:grid-cols-12 lg:overflow-hidden">
              {/* Colonne gauche : Photographie et galerie avec fondu enchaîné */}
              <div className="border-b border-[#D8D0C5] bg-[#F4F1EA]/60 lg:col-span-6 lg:overflow-y-auto lg:border-b-0 lg:border-r">
                <motion.div
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: prefersReduced ? 0.01 : 0.36, delay: 0.04, ease: LPB_EASE }}
                  className="p-4 pt-5 sm:p-6 lg:p-8"
                >
                  <div className="mx-auto max-w-[380px] overflow-hidden border border-[#D8D0C5] bg-[#FFFFFF] p-2 lg:max-w-none">
                    <AnimatePresence mode="wait">
                      {activeImage && (
                        <motion.div
                          key={`${activeImage.url}-${activeImageIdx}`}
                          initial={prefersReduced ? { opacity: 1 } : { opacity: 0.25, scale: 1.015 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={prefersReduced ? { opacity: 0 } : { opacity: 0.2 }}
                          transition={{ duration: prefersReduced ? 0.01 : 0.28, ease: LPB_EASE }}
                        >
                          <SmartImage
                            src={activeImage.url}
                            alt={activeImage.alt}
                            aspectClassName="aspect-[4/5]"
                            isOfficialPhoto={activeImage.isOfficialPhoto}
                            showProvenanceCaption={false}
                            priority
                          />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <p className="mt-2.5 text-center text-xs text-[#625A52] lg:text-left">
                    {activeImage?.isOfficialPhoto
                      ? 'Photographie officielle de la Maison Le Pain Bul'
                      : 'Visuel d’illustration temporaire (hors photographie officielle de la marque)'}
                  </p>

                  {/* Miniatures de galerie */}
                  {product.images.length > 1 && (
                    <div
                      className="mt-4 flex flex-wrap justify-center gap-2.5 lg:justify-start"
                      role="group"
                      aria-label="Miniatures du produit"
                    >
                      {product.images.map((img, idx) => {
                        const isCurrent = idx === activeImageIdx;
                        return (
                          <button
                            key={`${img.url}-${idx}`}
                            type="button"
                            onClick={() => setActiveImageIdx(idx)}
                            aria-label={`Afficher l’image ${idx + 1} sur ${product.images.length}`}
                            aria-pressed={isCurrent}
                            className={`h-20 w-16 overflow-hidden border p-0.5 transition-all duration-200 ${
                              isCurrent
                                ? 'border-[#24211E] bg-[#FFFFFF]'
                                : 'border-[#D8D0C5] bg-[#F4F1EA] opacity-80 hover:border-[#B89D69] hover:opacity-100'
                            }`}
                          >
                            <img
                              src={img.url}
                              alt={img.alt}
                              referrerPolicy="no-referrer"
                              className="h-full w-full object-cover"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </motion.div>
              </div>

              {/* Colonne droite : informations, variantes, quantité et CTA */}
              <div className="flex flex-col bg-[#FAF9F6] lg:col-span-6 lg:overflow-y-auto">
                <motion.div
                  initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: prefersReduced ? 0.01 : 0.36, delay: 0.08, ease: LPB_EASE }}
                  className="flex-1 p-5 sm:p-7 lg:p-8 lg:pr-12"
                >
                  {/* Métadonnées sobre sans pilules */}
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs">
                    <span className="font-medium uppercase tracking-[0.12em] text-[#7C6035]">
                      {category?.name || 'Collection Maison'}
                    </span>
                    <span aria-hidden="true" className="text-[#D8D0C5]">
                      ·
                    </span>
                    <span
                      className={`font-medium ${
                        isProductUnavailable ? 'text-[#625A52]' : 'text-[#24211E]'
                      }`}
                    >
                      {getAvailabilityLabel(product.availability)}
                    </span>
                  </div>

                  <h2
                    id="product-modal-title"
                    className="mt-2.5 pr-8 font-serif text-3xl font-normal leading-tight text-[#24211E] sm:text-4xl"
                  >
                    {product.title}
                  </h2>

                  {/* Prix actualisé en MAD avec transition douce lors du changement de variante */}
                  <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <motion.p
                      key={activePriceCents}
                      initial={prefersReduced ? false : { opacity: 0.45, y: -3 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.24, ease: LPB_EASE }}
                      className="tabular-price text-2xl font-medium text-[#24211E]"
                    >
                      {formatMadFromCents(activePriceCents)}
                    </motion.p>
                    {matchedVariant?.servings && (
                      <span className="text-xs text-[#625A52]">{matchedVariant.servings}</span>
                    )}
                    <span className="text-[11px] text-[#625A52]">
                      · Tarif d’exemple configurable
                    </span>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-[#625A52] sm:text-[15px]">
                    {product.description}
                  </p>

                  {/* Délai de préparation & conditions de remise */}
                  <div className="mt-5 border-y border-[#D8D0C5] py-3.5 text-xs text-[#625A52] space-y-1.5">
                    <p className="flex items-center gap-2 text-[#24211E] font-medium">
                      <Clock className="h-3.5 w-3.5 text-[#7C6035] shrink-0" aria-hidden="true" />
                      <span>
                        {formatLeadTime(product.preparationLeadHours)} — {product.preparationNote}
                      </span>
                    </p>
                    <p className="pl-5.5 text-[#625A52]">
                      Remise : {summarizeFulfillmentWindow(product)}
                    </p>
                  </div>

                  {/* Sélecteurs d'options (Taille / Parfum) */}
                  {product.optionGroups && product.optionGroups.length > 0 && (
                    <div className="mt-6 space-y-5">
                      {product.optionGroups.map((group) => (
                        <fieldset key={group.id}>
                          <legend className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                            {group.label}
                          </legend>
                          <div className="mt-2.5 flex flex-wrap gap-2">
                            {group.values.map((value) => {
                              const isSelected = selectedOptions[group.id] === value;
                              const isAvailable = isOptionValueAvailable(group.id, value);
                              return (
                                <button
                                  key={value}
                                  type="button"
                                  onClick={() => handleSelectOption(group.id, value)}
                                  aria-pressed={isSelected}
                                  className={`min-h-[40px] border px-3.5 py-2 text-xs font-medium transition-all duration-200 whitespace-nowrap ${
                                    isSelected
                                      ? isAvailable
                                        ? 'border-[#24211E] bg-[#24211E] text-[#FAF9F6]'
                                        : 'border-[#746A60] bg-[#F4F1EA] text-[#625A52] line-through'
                                      : isAvailable
                                        ? 'border-[#746A60] bg-[#FFFFFF] text-[#24211E] hover:border-[#24211E]'
                                        : 'border-[#D8D0C5] bg-[#F4F1EA]/70 text-[#625A52] line-through hover:border-[#746A60]'
                                  }`}
                                >
                                  {value}
                                  {!isAvailable && (
                                    <span className="ml-1.5 no-underline text-[10px] font-normal">
                                      (indisp.)
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </fieldset>
                      ))}
                    </div>
                  )}

                  {/* Alerte produit ou variante indisponible */}
                  <AnimatePresence>
                    {(isProductUnavailable || isVariantUnavailable) && (
                      <motion.div
                        role="status"
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="mt-5 flex items-start gap-2.5 border border-[#B89D69] bg-[#F4F1EA] p-3.5 text-xs leading-relaxed text-[#24211E]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-semibold">
                            {isProductUnavailable
                              ? 'Produit actuellement indisponible'
                              : 'Variante indisponible'}
                          </p>
                          <p className="mt-0.5 text-[#625A52]">
                            {isProductUnavailable
                              ? product.preparationNote ||
                                'Cette création reste visible au catalogue mais ne peut pas être commandée pour le moment.'
                              : matchedVariant?.unavailableReason ||
                                'Cette combinaison d’options n’est pas proposée actuellement. Sélectionnez une autre option.'}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Sélecteur de quantité et CTA Ajouter au panier */}
                  <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-stretch">
                    <div className="inline-flex min-h-[46px] items-center justify-between border border-[#746A60] bg-[#FFFFFF] sm:w-auto">
                      <button
                        type="button"
                        disabled={!canAddToCart || quantity <= 1}
                        onClick={() => {
                          setQuantity((q) => Math.max(1, q - 1));
                          setConfirmationMessage(null);
                          setJustAdded(false);
                        }}
                        aria-label="Diminuer la quantité"
                        className="inline-flex h-11 w-11 items-center justify-center text-[#24211E] hover:bg-[#F4F1EA] disabled:opacity-40 transition-colors"
                      >
                        <Minus className="h-4 w-4" aria-hidden="true" />
                      </button>
                      <motion.span
                        key={quantity}
                        initial={prefersReduced ? false : { scale: 0.88, opacity: 0.6 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ duration: 0.16, ease: LPB_EASE }}
                        className="tabular-price min-w-[36px] text-center text-sm font-medium text-[#24211E]"
                        aria-live="polite"
                      >
                        {quantity}
                      </motion.span>
                      <button
                        type="button"
                        disabled={!canAddToCart || quantity >= 20}
                        onClick={() => {
                          setQuantity((q) => Math.min(20, q + 1));
                          setConfirmationMessage(null);
                          setJustAdded(false);
                        }}
                        aria-label="Augmenter la quantité"
                        className="inline-flex h-11 w-11 items-center justify-center text-[#24211E] hover:bg-[#F4F1EA] disabled:opacity-40 transition-colors"
                      >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={!canAddToCart}
                      onClick={handleAddToCart}
                      className={`inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 px-6 py-3 text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                        !canAddToCart
                          ? 'bg-[#D8D0C5] text-[#625A52] cursor-not-allowed'
                          : justAdded
                            ? 'bg-[#7C6035] text-[#FAF9F6]'
                            : 'bg-[#24211E] text-[#FAF9F6] hover:bg-[#7C6035]'
                      }`}
                    >
                      {isProductUnavailable ? (
                        <span>Indisponible à la commande</span>
                      ) : isVariantUnavailable ? (
                        <span>Combinaison indisponible</span>
                      ) : justAdded ? (
                        <span className="inline-flex items-center gap-2">
                          <Check className="h-4 w-4" aria-hidden="true" />
                          <span>Ajouté au panier</span>
                        </span>
                      ) : (
                        <span>
                          Ajouter au panier —{' '}
                          <span className="tabular-price">{formatMadFromCents(totalLineCents)}</span>
                        </span>
                      )}
                    </button>
                  </div>

                  {/* Message d'erreur éventuel */}
                  {errorMessage && (
                    <p role="alert" className="mt-3 text-xs font-medium text-[#7C6035]">
                      {errorMessage}
                    </p>
                  )}

                  {/* État de confirmation après ajout */}
                  <AnimatePresence>
                    {confirmationMessage && (
                      <motion.div
                        role="status"
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.24, ease: LPB_EASE }}
                        className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-[#B89D69] bg-[#FFFFFF] px-4 py-3 text-xs"
                      >
                        <span className="flex items-center gap-2 font-medium text-[#24211E]">
                          <Check className="h-4 w-4 text-[#7C6035] shrink-0" aria-hidden="true" />
                          <span>{confirmationMessage}</span>
                        </span>
                        <div className="flex items-center gap-3 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              closeProductModal();
                              setCartOpen(true);
                            }}
                            className="lpb-link-underline font-medium text-[#7C6035] hover:text-[#24211E]"
                          >
                            Aperçu panier
                          </button>
                          <Link
                            to="/panier"
                            onClick={closeProductModal}
                            className="lpb-link-underline font-medium text-[#24211E] hover:text-[#7C6035]"
                          >
                            Voir /panier
                          </Link>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Ingrédients, allergènes et conservation — affichés UNIQUEMENT si renseignés */}
                  {(product.ingredients ||
                    (product.allergens && product.allergens.length > 0) ||
                    product.conservation) && (
                    <dl className="mt-7 space-y-3.5 border-t border-[#D8D0C5] pt-5 text-xs leading-relaxed">
                      {product.ingredients && (
                        <div>
                          <dt className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                            Ingrédients
                          </dt>
                          <dd className="mt-1 text-[#625A52]">{product.ingredients}</dd>
                        </div>
                      )}

                      {product.allergens && product.allergens.length > 0 && (
                        <div>
                          <dt className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                            Allergènes
                          </dt>
                          <dd className="mt-1 text-[#625A52]">{product.allergens.join(' · ')}</dd>
                        </div>
                      )}

                      {product.conservation && (
                        <div>
                          <dt className="font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                            Conservation & dégustation
                          </dt>
                          <dd className="mt-1 text-[#625A52]">{product.conservation}</dd>
                        </div>
                      )}
                    </dl>
                  )}
                </motion.div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
