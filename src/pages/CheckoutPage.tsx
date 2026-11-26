import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowLeft, Check, Clock, Lock } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useLpbStore } from '../store/LpbStoreContext';
import { FulfillmentMode } from '../types/lpb';
import { formatLeadTime, formatMadFromCents } from '../utils/format';
import {
  evaluateCartCompatibility,
  FULFILLMENT_MODE_LABELS,
} from '../utils/fulfillment';
import { LPB_EASE, LPB_EASE_EXIT, RevealText } from '../components/motion';

interface FieldErrors {
  mode?: string;
  date?: string;
  slot?: string;
  zone?: string;
  address?: string;
  name?: string;
  phone?: string;
  email?: string;
  cgv?: string;
  global?: string;
}

export const CheckoutPage: React.FC = () => {
  const { state, submitDemoOrder, openProductModal } = useLpbStore();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  const { fulfillment, boutique } = state.settings;

  const compatibility = useMemo(
    () => evaluateCartCompatibility(state.cart, state.products, fulfillment),
    [state.cart, state.products, fulfillment]
  );

  // États persistés dans le formulaire même en cas d'erreur de validation
  const [selectedMode, setSelectedMode] = useState<FulfillmentMode>(
    compatibility.commonModes[0] || 'retrait_boutique'
  );
  const [selectedDateIso, setSelectedDateIso] = useState<string>(
    compatibility.selectableDates[0]?.isoDate || ''
  );
  const [selectedSlotId, setSelectedSlotId] = useState<string>('');
  const [selectedZoneId, setSelectedZoneId] = useState<string>(
    fulfillment.deliveryZones.find((z) => z.enabled)?.id ||
      fulfillment.deliveryZones[0]?.id ||
      ''
  );
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromoCode, setAppliedPromoCode] = useState<string | null>(null);
  const [promoFeedback, setPromoFeedback] = useState<string | null>(null);
  const [cgvAccepted, setCgvAccepted] = useState(false);

  const [errors, setErrors] = useState<FieldErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submitLockRef = useRef(false);

  // Synchroniser le mode si les paramètres démo ou le panier changent
  useEffect(() => {
    if (
      compatibility.commonModes.length > 0 &&
      !compatibility.commonModes.includes(selectedMode)
    ) {
      setSelectedMode(compatibility.commonModes[0]);
    }
  }, [compatibility.commonModes, selectedMode]);

  // Synchroniser la date si la date sélectionnée devient bloquée ou indisponible
  useEffect(() => {
    if (
      compatibility.selectableDates.length > 0 &&
      !compatibility.selectableDates.some((d) => d.isoDate === selectedDateIso)
    ) {
      setSelectedDateIso(compatibility.selectableDates[0].isoDate);
    }
  }, [compatibility.selectableDates, selectedDateIso]);

  const activeModeSlots = useMemo(
    () => compatibility.slotsByMode[selectedMode] || [],
    [compatibility.slotsByMode, selectedMode]
  );

  // Synchroniser le créneau avec les créneaux paramétrés du mode actif
  useEffect(() => {
    if (
      activeModeSlots.length > 0 &&
      !activeModeSlots.some((s) => s.id === selectedSlotId)
    ) {
      setSelectedSlotId(activeModeSlots[0].id);
    }
  }, [activeModeSlots, selectedSlotId]);

  const selectedZone = useMemo(
    () => fulfillment.deliveryZones.find((z) => z.id === selectedZoneId),
    [fulfillment.deliveryZones, selectedZoneId]
  );

  const activePromo = useMemo(() => {
    if (!appliedPromoCode) return undefined;
    return fulfillment.promoCodes.find(
      (p) => p.enabled && p.code.toUpperCase() === appliedPromoCode.toUpperCase()
    );
  }, [appliedPromoCode, fulfillment.promoCodes]);

  const subtotalCents = compatibility.totalCents;
  const discountCents = activePromo
    ? Math.round((subtotalCents * activePromo.percentOff) / 100)
    : 0;
  const feeCents =
    selectedMode === 'livraison_rabat'
      ? selectedZone?.enabled
        ? selectedZone.feeCents
        : 0
      : fulfillment.pickupFeeCents;
  const totalCents = Math.max(0, subtotalCents - discountCents + feeCents);

  // Calcul fluide de la progression des 6 étapes du checkout invité
  const stepStates = useMemo(() => {
    const step1Done = compatibility.lines.length > 0;
    const step2Done = compatibility.commonModes.includes(selectedMode);
    const step3Done = Boolean(
      selectedDateIso &&
        compatibility.selectableDates.some((d) => d.isoDate === selectedDateIso) &&
        activeModeSlots.some((s) => s.id === selectedSlotId)
    );
    const phoneOk = customerPhone.replace(/\D/g, '').length >= 8;
    const deliveryOk =
      selectedMode !== 'livraison_rabat' ||
      (Boolean(selectedZone?.enabled) && deliveryAddress.trim().length >= 6);
    const step4Done = customerName.trim().length >= 2 && phoneOk && deliveryOk;
    const step5Done = step1Done && step2Done && step3Done && step4Done;
    const step6Done = step5Done && cgvAccepted;
    const steps = [
      { id: 1, label: 'Articles', done: step1Done },
      { id: 2, label: 'Réception', done: step2Done },
      { id: 3, label: 'Créneau', done: step3Done },
      { id: 4, label: 'Coordonnées', done: step4Done },
      { id: 5, label: 'Récapitulatif', done: step5Done },
      { id: 6, label: 'CGV', done: step6Done },
    ];
    const completedCount = steps.filter((s) => s.done).length;
    const percent = Math.round((completedCount / steps.length) * 100);
    return { steps, completedCount, percent };
  }, [
    compatibility.lines.length,
    compatibility.commonModes,
    compatibility.selectableDates,
    selectedMode,
    selectedDateIso,
    activeModeSlots,
    selectedSlotId,
    customerName,
    customerPhone,
    selectedZone,
    deliveryAddress,
    cgvAccepted,
  ]);

  const handleApplyPromo = () => {
    const cleaned = promoInput.trim().toUpperCase();
    if (!cleaned) {
      setAppliedPromoCode(null);
      setPromoFeedback(null);
      return;
    }
    const found = fulfillment.promoCodes.find(
      (p) => p.enabled && p.code.toUpperCase() === cleaned
    );
    if (!found) {
      setAppliedPromoCode(null);
      setPromoFeedback('Code avantage non reconnu dans les paramètres de démonstration.');
      return;
    }
    setAppliedPromoCode(found.code);
    setPromoFeedback(`${found.label} appliquée.`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Prévention stricte des doubles soumissions
    if (submitLockRef.current || isSubmitting) return;

    const nextErrors: FieldErrors = {};

    if (!compatibility.isCompatible) {
      nextErrors.global =
        compatibility.issues[0] ||
        'Votre panier contient des créations dont les conditions de réception sont incompatibles.';
    }

    if (!compatibility.commonModes.includes(selectedMode)) {
      nextErrors.mode = 'Veuillez sélectionner un mode de réception disponible.';
    }

    const chosenDateObj = compatibility.availableDates.find(
      (d) => d.isoDate === selectedDateIso
    );
    if (!chosenDateObj || chosenDateObj.blocked) {
      nextErrors.date =
        'Cette date est bloquée ou indisponible. Veuillez choisir une date compatible.';
    }

    const chosenSlotObj = activeModeSlots.find((s) => s.id === selectedSlotId);
    if (!chosenSlotObj) {
      nextErrors.slot = 'Veuillez sélectionner un créneau compatible.';
    }

    if (selectedMode === 'livraison_rabat') {
      if (!fulfillment.deliveryEnabled) {
        nextErrors.mode = 'La livraison est désactivée dans les paramètres de démonstration.';
      }
      if (!selectedZone || !selectedZone.enabled) {
        nextErrors.zone =
          selectedZone?.note ||
          'Cette zone n’est pas desservie en livraison. Choisissez une zone active à Rabat ou le retrait boutique.';
      }
      if (deliveryAddress.trim().length < 6) {
        nextErrors.address =
          'Veuillez indiquer votre adresse de livraison complète à Rabat (rue, numéro, immeuble).';
      }
    }

    if (customerName.trim().length < 2) {
      nextErrors.name = 'Veuillez renseigner votre nom complet.';
    }

    const phoneDigits = customerPhone.replace(/\D/g, '');
    if (phoneDigits.length < 8) {
      nextErrors.phone =
        'Veuillez renseigner un numéro de téléphone valide (au moins 8 chiffres).';
    }

    if (
      customerEmail.trim().length > 0 &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())
    ) {
      nextErrors.email = 'Le format de l’adresse e-mail saisie est invalide.';
    }

    if (!cgvAccepted) {
      nextErrors.cgv =
        'L’acceptation des Conditions Générales de Vente est obligatoire pour confirmer.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    submitLockRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    const result = submitDemoOrder({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim() || undefined,
      fulfillmentMode: selectedMode,
      deliveryZoneId: selectedMode === 'livraison_rabat' ? selectedZone?.id : undefined,
      deliveryAddress:
        selectedMode === 'livraison_rabat' ? deliveryAddress.trim() : undefined,
      deliveryNote:
        selectedMode === 'livraison_rabat' ? deliveryNote.trim() || undefined : undefined,
      pickupDate: chosenDateObj!.label,
      pickupDateIso: chosenDateObj!.isoDate,
      pickupSlot: `${chosenSlotObj!.label} (${chosenSlotObj!.range})`,
      promoCode: appliedPromoCode || undefined,
      cgvAccepted: true,
    });

    if (!result.ok || !result.order) {
      submitLockRef.current = false;
      setIsSubmitting(false);
      setErrors({
        global:
          result.error ||
          'Impossible de valider la commande dans l’état actuel. Vérifiez vos sélections.',
      });
      return;
    }

    navigate(`/commande/confirmee?ref=${encodeURIComponent(result.order.id)}`, {
      replace: true,
    });
  };

  if (compatibility.lines.length === 0) {
    return (
      <div className="bg-[#FAF9F6] py-14 sm:py-20">
        <div className="mx-auto max-w-[920px] px-4 sm:px-6 lg:px-10">
          <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-10 text-center sm:p-16">
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-[#7C6035]">
              Commande invité
            </p>
            <h1 className="mt-3 font-serif text-4xl font-normal text-[#24211E]">
              Votre panier est vide
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm text-[#625A52]">
              Ajoutez d’abord des créations depuis l’E-Shop avant d’accéder à l’étape de commande.
            </p>
            <Link
              to="/e-shop"
              className="mt-7 inline-flex min-h-[46px] items-center justify-center bg-[#24211E] px-7 py-3 text-sm font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
            >
              Découvrir l’E-Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#FAF9F6] py-10 sm:py-14 lg:py-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        <Link
          to="/panier"
          className="inline-flex items-center gap-2 text-xs font-medium text-[#625A52] hover:text-[#24211E] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retour au panier</span>
        </Link>

        <div className="mt-5 border-b border-[#D8D0C5] pb-7">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
            Commande invité · Sans création de compte · Paiement à la réception uniquement
          </p>
          <RevealText
            as="h1"
            immediate
            className="mt-2 font-serif text-4xl font-normal text-[#24211E] sm:text-5xl"
          >
            Finaliser votre commande
          </RevealText>

          {/* Barre de progression accessible et animée des 6 étapes */}
          <div className="mt-6 max-w-2xl">
            <div className="flex items-center justify-between text-[11px] font-medium text-[#625A52]">
              <span>Progression de votre commande</span>
              <span className="tabular-price text-[#7C6035]">
                {stepStates.completedCount} / {stepStates.steps.length} étapes prêtes
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Progression du formulaire de commande"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stepStates.percent}
              className="mt-2 h-[3px] w-full overflow-hidden bg-[#D8D0C5]/70"
            >
              <motion.div
                className="h-full origin-left bg-[#7C6035]"
                initial={false}
                animate={{ scaleX: Math.max(0.06, stepStates.percent / 100) }}
                transition={{ duration: prefersReduced ? 0.01 : 0.4, ease: LPB_EASE }}
              />
            </div>
            <ol className="mt-2.5 hidden grid-cols-6 gap-2 text-[11px] sm:grid">
              {stepStates.steps.map((st) => (
                <li
                  key={st.id}
                  className={`flex items-center gap-1 transition-colors duration-200 ${
                    st.done ? 'font-medium text-[#24211E]' : 'text-[#625A52]/80'
                  }`}
                >
                  <span
                    className={`inline-flex h-4 w-4 shrink-0 items-center justify-center border text-[9px] transition-colors duration-200 ${
                      st.done
                        ? 'border-[#24211E] bg-[#24211E] text-[#FAF9F6]'
                        : 'border-[#D8D0C5] bg-[#FFFFFF] text-[#625A52]'
                    }`}
                  >
                    {st.done ? <Check className="h-2.5 w-2.5" aria-hidden="true" /> : st.id}
                  </span>
                  <span className="truncate">{st.label}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Blocage global si panier incompatible */}
        {!compatibility.isCompatible && (
          <div
            role="alert"
            className="mt-8 border border-[#B89D69] bg-[#F4F1EA] p-6"
          >
            <div className="flex items-start gap-3">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#7C6035]" aria-hidden="true" />
              <div className="flex-1">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  Commande momentanément bloquée
                </h2>
                <ul className="mt-2 space-y-1.5 text-sm text-[#625A52]">
                  {compatibility.issues.map((issue, idx) => (
                    <li key={idx}>{issue}</li>
                  ))}
                </ul>
                <Link
                  to="/panier"
                  className="mt-4 inline-flex min-h-[42px] items-center bg-[#24211E] px-5 py-2 text-xs font-medium text-[#FAF9F6] hover:bg-[#7C6035]"
                >
                  Modifier mon panier
                </Link>
              </div>
            </div>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10"
        >
          {/* Colonne principale : Étapes 1 à 4 + Étape 6 */}
          <div className="space-y-7 lg:col-span-7">
            {/* ÉTAPE 1 : Vérification des articles et variantes */}
            <section
              aria-labelledby="step-1-title"
              className="border border-[#D8D0C5] bg-[#FFFFFF] p-5 sm:p-7"
            >
              <div className="flex items-center justify-between gap-4 border-b border-[#D8D0C5] pb-4">
                <div>
                  <p className="tabular-price text-xs font-medium text-[#7C6035]">Étape 01</p>
                  <h2 id="step-1-title" className="mt-0.5 font-serif text-2xl font-normal text-[#24211E]">
                    Vérification des articles et variantes
                  </h2>
                </div>
                <Link
                  to="/panier"
                  className="text-xs font-medium text-[#7C6035] underline underline-offset-4 hover:text-[#24211E]"
                >
                  Modifier
                </Link>
              </div>

              <ul className="mt-4 divide-y divide-[#D8D0C5]/70">
                {compatibility.lines.map((line) => {
                  const thumb = line.product.images[0];
                  return (
                    <li
                      key={`${line.item.productId}-${line.item.variantId}`}
                      className="flex items-center justify-between gap-4 py-3.5"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <button
                          type="button"
                          onClick={() => openProductModal(line.product.id)}
                          className="h-16 w-14 shrink-0 overflow-hidden border border-[#D8D0C5]/70 bg-[#F4F1EA]"
                          aria-label={`Inspecter ${line.product.title}`}
                        >
                          <img
                            src={thumb?.url || ''}
                            alt={thumb?.alt || line.product.title}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                        </button>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-[#24211E]">
                            {line.product.title}
                          </p>
                          <p className="text-xs text-[#625A52]">
                            {line.variant.label} · Qté {line.item.quantity}
                          </p>
                        </div>
                      </div>
                      <span className="tabular-price shrink-0 text-sm font-semibold text-[#24211E]">
                        {formatMadFromCents(line.lineTotalCents)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </section>

            {/* ÉTAPE 2 : Mode de réception (uniquement si activé dans les paramètres démo) */}
            <section
              aria-labelledby="step-2-title"
              className="border border-[#D8D0C5] bg-[#FFFFFF] p-5 sm:p-7"
            >
              <p className="tabular-price text-xs font-medium text-[#7C6035]">Étape 02</p>
              <h2 id="step-2-title" className="mt-0.5 font-serif text-2xl font-normal text-[#24211E]">
                Mode de réception
              </h2>
              <p className="mt-1 text-xs text-[#625A52]">
                Seuls les services activés et compatibles avec tous vos produits sont proposés.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {fulfillment.pickupEnabled && (
                  <button
                    type="button"
                    disabled={!compatibility.commonModes.includes('retrait_boutique')}
                    onClick={() => {
                      setSelectedMode('retrait_boutique');
                      setErrors((prev) => ({ ...prev, mode: undefined, zone: undefined, address: undefined }));
                    }}
                    aria-pressed={selectedMode === 'retrait_boutique'}
                    className={`border p-4 text-left transition-colors ${
                      selectedMode === 'retrait_boutique' &&
                      compatibility.commonModes.includes('retrait_boutique')
                        ? 'border-[#24211E] bg-[#24211E] text-[#FAF9F6]'
                        : compatibility.commonModes.includes('retrait_boutique')
                          ? 'border-[#746A60] bg-[#FAF9F6] text-[#24211E] hover:border-[#24211E]'
                          : 'cursor-not-allowed border-[#D8D0C5] bg-[#F4F1EA] text-[#625A52] opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">
                        {FULFILLMENT_MODE_LABELS.retrait_boutique.label}
                      </span>
                      <span className="tabular-price text-xs font-semibold">
                        {fulfillment.pickupFeeCents === 0
                          ? 'Offert'
                          : formatMadFromCents(fulfillment.pickupFeeCents)}
                      </span>
                    </div>
                    <p
                      className={`mt-1 text-xs ${
                        selectedMode === 'retrait_boutique' &&
                        compatibility.commonModes.includes('retrait_boutique')
                          ? 'text-[#F4F1EA]'
                          : 'text-[#625A52]'
                      }`}
                    >
                      {boutique.addressLine1}, {boutique.addressLine2}
                    </p>
                  </button>
                )}

                {fulfillment.deliveryEnabled && (
                  <button
                    type="button"
                    disabled={!compatibility.commonModes.includes('livraison_rabat')}
                    onClick={() => {
                      setSelectedMode('livraison_rabat');
                      setErrors((prev) => ({ ...prev, mode: undefined }));
                    }}
                    aria-pressed={selectedMode === 'livraison_rabat'}
                    className={`border p-4 text-left transition-colors ${
                      selectedMode === 'livraison_rabat' &&
                      compatibility.commonModes.includes('livraison_rabat')
                        ? 'border-[#24211E] bg-[#24211E] text-[#FAF9F6]'
                        : compatibility.commonModes.includes('livraison_rabat')
                          ? 'border-[#746A60] bg-[#FAF9F6] text-[#24211E] hover:border-[#24211E]'
                          : 'cursor-not-allowed border-[#D8D0C5] bg-[#F4F1EA] text-[#625A52] opacity-65'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium">
                        {FULFILLMENT_MODE_LABELS.livraison_rabat.label}
                      </span>
                      <span className="text-xs font-semibold">Selon zone</span>
                    </div>
                    <p
                      className={`mt-1 text-xs ${
                        selectedMode === 'livraison_rabat' &&
                        compatibility.commonModes.includes('livraison_rabat')
                          ? 'text-[#F4F1EA]'
                          : 'text-[#625A52]'
                      }`}
                    >
                      {compatibility.commonModes.includes('livraison_rabat')
                        ? 'Zones actives de Rabat configurables en démo.'
                        : 'Non disponible pour au moins un article de votre panier.'}
                    </p>
                  </button>
                )}
              </div>

              {!fulfillment.deliveryEnabled && (
                <p className="mt-3 text-xs text-[#625A52]">
                  La livraison est actuellement désactivée dans les paramètres de démonstration ;
                  seul le retrait en boutique à Rabat est proposé.
                </p>
              )}
              {!fulfillment.pickupEnabled && (
                <p className="mt-3 text-xs text-[#625A52]">
                  Le retrait en boutique est actuellement désactivé dans les paramètres de
                  démonstration.
                </p>
              )}
              {errors.mode && (
                <p role="alert" className="mt-3 text-xs font-medium text-[#7C6035]">
                  {errors.mode}
                </p>
              )}
            </section>

            {/* ÉTAPE 3 : Date et créneau compatible (indépendants des horaires d'ouverture boutique) */}
            <section
              aria-labelledby="step-3-title"
              className="border border-[#D8D0C5] bg-[#FFFFFF] p-5 sm:p-7"
            >
              <p className="tabular-price text-xs font-medium text-[#7C6035]">Étape 03</p>
              <h2 id="step-3-title" className="mt-0.5 font-serif text-2xl font-normal text-[#24211E]">
                Date et créneau de remise
              </h2>
              <p className="mt-1 text-xs text-[#625A52]">
                {formatLeadTime(compatibility.requiredLeadHours)} · Créneaux paramétrés
                spécifiquement pour les commandes (indépendants des horaires d’ouverture de la
                boutique).
              </p>

              <div className="mt-5 space-y-5">
                <div>
                  <label
                    htmlFor="checkout-date"
                    className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]"
                  >
                    Date souhaitée *
                  </label>
                  <select
                    id="checkout-date"
                    value={selectedDateIso}
                    onChange={(e) => {
                      setSelectedDateIso(e.target.value);
                      setErrors((prev) => ({ ...prev, date: undefined }));
                    }}
                    aria-invalid={Boolean(errors.date)}
                    className="mt-2 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                  >
                    {compatibility.availableDates.map((d) => (
                      <option key={d.isoDate} value={d.isoDate} disabled={d.blocked}>
                        {d.label}
                        {d.blocked ? ' — Indisponible (date bloquée)' : ''}
                      </option>
                    ))}
                  </select>
                  {fulfillment.blockedDates.length > 0 && (
                    <p className="mt-1.5 text-[11px] text-[#625A52]">
                      Certaines dates sont bloquées dans les paramètres de démonstration et ne
                      peuvent pas être choisies.
                    </p>
                  )}
                  {errors.date && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#7C6035]">
                      {errors.date}
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]">
                    Créneau horaire compatible *
                  </legend>
                  {activeModeSlots.length === 0 ? (
                    <p className="mt-2 text-xs text-[#7C6035]">
                      Aucun créneau compatible n’est actif pour ce mode de réception.
                    </p>
                  ) : (
                    <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {activeModeSlots.map((slot) => {
                        const active = selectedSlotId === slot.id;
                        return (
                          <button
                            key={slot.id}
                            type="button"
                            onClick={() => {
                              setSelectedSlotId(slot.id);
                              setErrors((prev) => ({ ...prev, slot: undefined }));
                            }}
                            aria-pressed={active}
                            className={`border px-4 py-3 text-left transition-colors ${
                              active
                                ? 'border-[#24211E] bg-[#24211E] text-[#FAF9F6]'
                                : 'border-[#746A60] bg-[#FAF9F6] text-[#24211E] hover:border-[#24211E]'
                            }`}
                          >
                            <span className="block text-xs font-medium">{slot.label}</span>
                            <span
                              className={`tabular-price mt-0.5 block text-xs ${
                                active ? 'text-[#F4F1EA]' : 'text-[#625A52]'
                              }`}
                            >
                              {slot.range}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}
                  {errors.slot && (
                    <p role="alert" className="mt-2 text-xs font-medium text-[#7C6035]">
                      {errors.slot}
                    </p>
                  )}
                </fieldset>
              </div>
            </section>

            {/* ÉTAPE 4 : Coordonnées invité (+ Zone & Adresse UNIQUEMENT en livraison) */}
            <section
              aria-labelledby="step-4-title"
              className="border border-[#D8D0C5] bg-[#FFFFFF] p-5 sm:p-7"
            >
              <p className="tabular-price text-xs font-medium text-[#7C6035]">Étape 04</p>
              <h2 id="step-4-title" className="mt-0.5 font-serif text-2xl font-normal text-[#24211E]">
                Vos coordonnées
              </h2>
              <p className="mt-1 text-xs text-[#625A52]">
                Pour vos tests de démonstration, utilisez des coordonnées fictives (aucune donnée
                n’est envoyée à un serveur externe).
              </p>

              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="guest-name" className="block text-xs font-medium text-[#24211E]">
                      Nom complet *
                    </label>
                    <input
                      id="guest-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        setErrors((prev) => ({ ...prev, name: undefined }));
                      }}
                      aria-invalid={Boolean(errors.name)}
                      placeholder="Ex. Nadia Benali (démo)"
                      className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                    />
                    {errors.name && (
                      <p role="alert" className="mt-1 text-xs font-medium text-[#7C6035]">
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="guest-phone" className="block text-xs font-medium text-[#24211E]">
                      Téléphone *
                    </label>
                    <input
                      id="guest-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        setErrors((prev) => ({ ...prev, phone: undefined }));
                      }}
                      aria-invalid={Boolean(errors.phone)}
                      placeholder="Ex. +212 6 00 00 00 00"
                      className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                    />
                    {errors.phone && (
                      <p role="alert" className="mt-1 text-xs font-medium text-[#7C6035]">
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="guest-email" className="block text-xs font-medium text-[#24211E]">
                    Adresse e-mail <span className="font-normal text-[#625A52]">(facultatif)</span>
                  </label>
                  <input
                    id="guest-email"
                    type="email"
                    value={customerEmail}
                    onChange={(e) => {
                      setCustomerEmail(e.target.value);
                      setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    aria-invalid={Boolean(errors.email)}
                    placeholder="exemple@domaine.example"
                    className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs font-medium text-[#7C6035]">
                      {errors.email}
                    </p>
                  )}
                </div>

                {/* Adresse & Zone affichées UNIQUEMENT en livraison */}
                <AnimatePresence initial={false}>
                  {selectedMode === 'livraison_rabat' && (
                    <motion.div
                      key="delivery-panel"
                      initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
                      transition={{ duration: prefersReduced ? 0.01 : 0.32, ease: LPB_EASE }}
                      className="overflow-hidden"
                    >
                      <div className="mt-5 space-y-4 border-t border-[#D8D0C5] pt-5">
                        <div>
                          <label
                            htmlFor="delivery-zone"
                            className="block text-xs font-semibold uppercase tracking-[0.1em] text-[#7C6035]"
                          >
                            Zone de livraison à Rabat *
                          </label>
                          <select
                            id="delivery-zone"
                            value={selectedZoneId}
                            onChange={(e) => {
                              setSelectedZoneId(e.target.value);
                              setErrors((prev) => ({ ...prev, zone: undefined }));
                            }}
                            aria-invalid={Boolean(errors.zone)}
                            className="mt-2 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                          >
                            {fulfillment.deliveryZones.map((zone) => (
                              <option key={zone.id} value={zone.id}>
                                {zone.name} —{' '}
                                {zone.enabled
                                  ? formatMadFromCents(zone.feeCents)
                                  : 'Zone non desservie'}
                              </option>
                            ))}
                          </select>

                          {selectedZone && !selectedZone.enabled && (
                            <div
                              role="alert"
                              className="mt-2.5 flex items-start gap-2 border border-[#B89D69] bg-[#F4F1EA] p-3 text-xs text-[#24211E]"
                            >
                              <AlertCircle
                                className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]"
                                aria-hidden="true"
                              />
                              <span>
                                {selectedZone.note ||
                                  'Cette zone est hors périmètre de livraison. Sélectionnez un secteur desservi à Rabat ou optez pour le retrait boutique.'}
                              </span>
                            </div>
                          )}

                          {errors.zone && (
                            <p role="alert" className="mt-1.5 text-xs font-medium text-[#7C6035]">
                              {errors.zone}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="delivery-address"
                            className="block text-xs font-medium text-[#24211E]"
                          >
                            Adresse de livraison *
                          </label>
                          <input
                            id="delivery-address"
                            type="text"
                            required
                            value={deliveryAddress}
                            onChange={(e) => {
                              setDeliveryAddress(e.target.value);
                              setErrors((prev) => ({ ...prev, address: undefined }));
                            }}
                            aria-invalid={Boolean(errors.address)}
                            placeholder="Numéro, rue, immeuble, appartement (Rabat)"
                            className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                          />
                          {errors.address && (
                            <p role="alert" className="mt-1 text-xs font-medium text-[#7C6035]">
                              {errors.address}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="delivery-note"
                            className="block text-xs font-medium text-[#24211E]"
                          >
                            Indications de remise{' '}
                            <span className="font-normal text-[#625A52]">(facultatif)</span>
                          </label>
                          <input
                            id="delivery-note"
                            type="text"
                            value={deliveryNote}
                            onChange={(e) => setDeliveryNote(e.target.value)}
                            placeholder="Interphone, étage, consigne particulière…"
                            className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                          />
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>
          </div>

          {/* Colonne latérale : Étapes 5 et 6 (Récapitulatif financier, CGV & Confirmation) */}
          <div className="lg:col-span-5">
            <div className="sticky top-24 border border-[#D8D0C5] bg-[#FFFFFF] p-6 sm:p-8">
              <p className="tabular-price text-xs font-medium text-[#7C6035]">Étapes 05 & 06</p>
              <h2 className="mt-0.5 font-serif text-2xl font-normal text-[#24211E]">
                Récapitulatif & confirmation
              </h2>

              {/* Code remise démonstration facultatif */}
              <div className="mt-5 border-t border-[#D8D0C5] pt-5">
                <label htmlFor="checkout-promo" className="block text-xs font-medium text-[#24211E]">
                  Code remise éventuel <span className="font-normal text-[#625A52]">(ex. DEMO10)</span>
                </label>
                <div className="mt-1.5 flex gap-2">
                  <input
                    id="checkout-promo"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Saisir un code"
                    className="min-h-[40px] flex-1 border border-[#746A60] bg-[#FAF9F6] px-3 text-xs uppercase text-[#24211E]"
                  />
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="min-h-[40px] border border-[#746A60] bg-[#FAF9F6] px-4 text-xs font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6] transition-colors whitespace-nowrap"
                  >
                    Appliquer
                  </button>
                </div>
                {promoFeedback && (
                  <p className="mt-1.5 text-xs text-[#7C6035]">{promoFeedback}</p>
                )}
              </div>

              {/* Détail financier */}
              <dl className="mt-5 space-y-2.5 border-y border-[#D8D0C5] py-5 text-sm">
                <div className="flex items-center justify-between">
                  <dt className="text-[#625A52]">Sous-total articles</dt>
                  <dd className="tabular-price font-medium text-[#24211E]">
                    {formatMadFromCents(subtotalCents)}
                  </dd>
                </div>

                <AnimatePresence initial={false}>
                  {discountCents > 0 && activePromo && (
                    <motion.div
                      key="checkout-discount-row"
                      initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -4 }}
                      transition={{ duration: 0.22, ease: LPB_EASE }}
                      className="flex items-center justify-between text-[#7C6035]"
                    >
                      <dt>{activePromo.label}</dt>
                      <dd className="tabular-price font-medium">
                        − {formatMadFromCents(discountCents)}
                      </dd>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center justify-between">
                  <dt className="text-[#625A52]">
                    {selectedMode === 'livraison_rabat'
                      ? `Frais de livraison (${selectedZone?.name || 'Rabat'})`
                      : 'Frais de retrait boutique'}
                  </dt>
                  <motion.dd
                    key={feeCents}
                    initial={prefersReduced ? false : { opacity: 0.5, y: -2 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.22, ease: LPB_EASE }}
                    className="tabular-price font-medium text-[#24211E]"
                  >
                    {feeCents === 0 ? 'Offert' : formatMadFromCents(feeCents)}
                  </motion.dd>
                </div>

                <div className="flex items-center justify-between border-t border-[#D8D0C5]/80 pt-3 text-base">
                  <dt className="font-medium text-[#24211E]">Total à régler à la réception</dt>
                  <motion.dd
                    key={totalCents}
                    initial={prefersReduced ? false : { opacity: 0.5, y: -3 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, ease: LPB_EASE }}
                    className="tabular-price font-semibold text-[#24211E]"
                  >
                    {formatMadFromCents(totalCents)}
                  </motion.dd>
                </div>
              </dl>

              {/* Rappel Paiement à la réception uniquement */}
              <div className="mt-5 border border-[#D8D0C5] bg-[#FAF9F6] p-4 text-xs leading-relaxed text-[#625A52]">
                <p className="flex items-center gap-2 font-semibold text-[#24211E]">
                  <Lock className="h-3.5 w-3.5 text-[#7C6035]" aria-hidden="true" />
                  <span>Paiement à la réception uniquement</span>
                </p>
                <p className="mt-1">
                  Aucun paiement en ligne n’est demandé sur ce site. Le règlement en MAD s’effectue
                  uniquement lors de la remise de votre commande.
                </p>
              </div>

              {/* Acceptation explicite des CGV */}
              <div className="mt-5">
                <label className="flex items-start gap-3 text-xs leading-relaxed text-[#24211E]">
                  <input
                    type="checkbox"
                    checked={cgvAccepted}
                    onChange={(e) => {
                      setCgvAccepted(e.target.checked);
                      setErrors((prev) => ({ ...prev, cgv: undefined }));
                    }}
                    aria-invalid={Boolean(errors.cgv)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#24211E]"
                  />
                  <span>
                    J’accepte expressément les{' '}
                    <Link
                      to="/cgv"
                      className="font-medium text-[#7C6035] underline underline-offset-4 hover:text-[#24211E]"
                    >
                      Conditions Générales de Vente
                    </Link>{' '}
                    et je comprends que cette commande est une simulation locale de démonstration. *
                  </span>
                </label>
                {errors.cgv && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#7C6035]">
                    {errors.cgv}
                  </p>
                )}
              </div>

              <AnimatePresence>
                {errors.global && (
                  <motion.div
                    key="checkout-global-error"
                    role="alert"
                    initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, transition: { duration: 0.16, ease: LPB_EASE_EXIT } }}
                    transition={{ duration: 0.24, ease: LPB_EASE }}
                    className="mt-4 flex items-start gap-2 border border-[#B89D69] bg-[#F4F1EA] p-3 text-xs text-[#24211E]"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]" aria-hidden="true" />
                    <span>{errors.global}</span>
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                type="submit"
                disabled={
                  !compatibility.isCompatible ||
                  isSubmitting ||
                  (selectedMode === 'livraison_rabat' && Boolean(selectedZone && !selectedZone.enabled))
                }
                className={`mt-6 inline-flex min-h-[50px] w-full items-center justify-center gap-2 px-6 py-3.5 text-sm font-medium transition-colors ${
                  !compatibility.isCompatible ||
                  isSubmitting ||
                  (selectedMode === 'livraison_rabat' && Boolean(selectedZone && !selectedZone.enabled))
                    ? 'cursor-not-allowed bg-[#D8D0C5] text-[#625A52]'
                    : 'bg-[#24211E] text-[#FAF9F6] hover:bg-[#7C6035]'
                }`}
              >
                {isSubmitting ? (
                  <>
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>Enregistrement en cours…</span>
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>
                      Confirmer la commande —{' '}
                      <span className="tabular-price">{formatMadFromCents(totalCents)}</span>
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
