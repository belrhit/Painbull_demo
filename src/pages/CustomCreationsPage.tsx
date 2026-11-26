import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Check, ImagePlus, MessageCircle, Trash2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/initialData';
import { useLpbStore } from '../store/LpbStoreContext';
import { useCmsPage } from '../hooks/useCmsPage';
import { SmartImage } from '../components/shared/SmartImage';
import {
  AnimatedDivider,
  AnimatedSection,
  ImageReveal,
  LPB_EASE,
  RevealText,
  StaggeredGrid,
  StaggeredItem,
} from '../components/motion';

interface CustomFormErrors {
  fullName?: string;
  phone?: string;
  email?: string;
  notes?: string;
  referenceImage?: string;
}

const CREATION_TYPES = [
  {
    index: '01',
    title: 'Mariages & Pièces montées',
    description:
      'Pièces à étages sobres, finitions ivoire ou cacao, pensées pour l’architecture de votre réception à Rabat.',
  },
  {
    index: '02',
    title: 'Réceptions familiales',
    description:
      'Grands entremets signatures et assortiments de mignardises calibrés selon le nombre exact de vos invités.',
  },
  {
    index: '03',
    title: 'Événements d’entreprise',
    description:
      'Plateaux de réception, coffrets chocolats et présentations soignées pour inaugurations, conférences et dîners officiels.',
  },
  {
    index: '04',
    title: 'Dîners privés & Anniversaires',
    description:
      'Créations personnalisées autour d’un accord de saveurs précis : chocolat noir, vanille, praliné ou fruits de saison.',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: 'Étape 01',
    title: 'Partagez les contours de votre projet',
    description:
      'Précisez le type d’événement, la date envisagée, le nombre de convives, vos envies de saveurs et, si vous le souhaitez, une image d’inspiration.',
  },
  {
    step: 'Étape 02',
    title: 'Étude et échange avec l’atelier',
    description:
      'Chaque demande est examinée individuellement par l’équipe à Rabat afin d’ajuster les formats, les accords et la faisabilité technique.',
  },
  {
    step: 'Étape 03',
    title: 'Façonnage dédié et remise',
    description:
      'Après validation directe des détails avec la Maison, la pièce est réalisée sur commande puis remise selon les modalités convenues.',
  },
];

export const CustomCreationsPage: React.FC = () => {
  const { state, submitCustomRequest } = useLpbStore();
  const prefersReduced = useReducedMotion();
  const { getSection } = useCmsPage('creations-sur-mesure');
  const heroBlock = getSection('csm-hero');
  const typesBlock = getSection('csm-types');
  const stepsBlock = getSection('csm-steps');
  const formBlock = getSection('csm-form');

  const whatsappNumber = state.settings.boutique.whatsappNumber.trim();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState('Réception familiale');
  const [eventDate, setEventDate] = useState('');
  const [guests, setGuests] = useState('20 à 40 personnes');
  const [notes, setNotes] = useState('');
  const [referenceImageName, setReferenceImageName] = useState<string | undefined>(undefined);
  const [referenceImagePreview, setReferenceImagePreview] = useState<string | undefined>(undefined);

  const [errors, setErrors] = useState<CustomFormErrors>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({
        ...prev,
        referenceImage: 'Veuillez sélectionner un fichier image (JPG, PNG ou WebP).',
      }));
      return;
    }

    setErrors((prev) => ({ ...prev, referenceImage: undefined }));
    setReferenceImageName(file.name);

    // Conserver un aperçu léger en localStorage uniquement si <= 200 Ko
    if (file.size <= 200 * 1024) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setReferenceImagePreview(reader.result);
        }
      };
      reader.readAsDataURL(file);
    } else {
      setReferenceImagePreview(undefined);
    }
  };

  const clearReferenceImage = () => {
    setReferenceImageName(undefined);
    setReferenceImagePreview(undefined);
    setErrors((prev) => ({ ...prev, referenceImage: undefined }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validate = (): CustomFormErrors => {
    const next: CustomFormErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Veuillez renseigner votre nom complet.';
    }
    const cleanPhone = phone.replace(/[\s().-]+/g, '');
    if (cleanPhone.length < 8) {
      next.phone = 'Veuillez indiquer un numéro de téléphone joignable.';
    }
    if (email.trim().length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Le format de l’adresse e-mail semble invalide.';
    }
    if (notes.trim().length < 10) {
      next.notes = 'Décrivez brièvement votre besoin (saveurs, format ou ambiance souhaitée).';
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const record = submitCustomRequest({
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim() || undefined,
      eventType,
      eventDate: eventDate || 'À définir',
      guests,
      notes: notes.trim(),
      referenceImageName,
      referenceImagePreview,
    });

    setSubmittedRef(record.id);
    setFullName('');
    setPhone('');
    setEmail('');
    setEventDate('');
    setNotes('');
    clearReferenceImage();
  };

  const cleanWhatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/[^\d]/g, '')}`
    : '';

  return (
    <div className="bg-[#FAF9F6] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {/* En-tête éditorial & visuel immersif */}
        {heroBlock?.visible !== false && (
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="lg:col-span-6">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                {heroBlock?.eyebrow || 'Créations sur mesure · Rabat'}
              </p>
              <RevealText
                as="h1"
                immediate
                className="mt-3 font-serif text-4xl font-normal leading-tight text-[#24211E] sm:text-5xl lg:text-[3.35rem]"
              >
                {heroBlock?.title || 'Imaginer une pièce dédiée à votre réception'}
              </RevealText>
              <p className="mt-5 max-w-[56ch] text-[15px] leading-relaxed text-[#625A52]">
                {heroBlock?.subtitle ||
                  'Pour un mariage, une réception familiale ou un événement d’entreprise à Rabat, la Maison LE PAIN BUL étudie avec vous une création hors catalogue : proportions, équilibre des saveurs et présentation sobre accordée à votre table.'}
              </p>
              <p className="mt-3 max-w-[56ch] text-sm leading-relaxed text-[#625A52]">
                {heroBlock?.body ||
                  'Les demandes sur mesure sont traitées indépendamment de l’E-Shop et du panier. Elles ne donnent lieu à aucun devis automatique ni paiement en ligne.'}
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <a
                  href="#formulaire-sur-mesure"
                  className="inline-flex min-h-[46px] items-center justify-center bg-[#24211E] px-6 py-3 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#7C6035]"
                >
                  {heroBlock?.ctaLabel || 'Déposer une demande'}
                </a>
                {whatsappNumber && (
                  <a
                    href={cleanWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[46px] items-center justify-center gap-2 border border-[#746A60] bg-[#FFFFFF] px-5 py-3 text-sm font-medium text-[#24211E] transition-colors hover:border-[#24211E] hover:bg-[#F4F1EA]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#7C6035]" aria-hidden="true" />
                    <span>Échanger sur WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-12">
                <ImageReveal
                  parallax
                  className="sm:col-span-8 border border-[#D8D0C5] bg-[#FFFFFF] p-2.5"
                >
                  <SmartImage
                    src={heroBlock?.imageUrl || BRAND_ASSETS.tempCustomCake}
                    alt={
                      heroBlock?.imageAlt ||
                      'Gâteau de réception à étages minimaliste en finition ivoire'
                    }
                    aspectClassName="aspect-[4/5]"
                    isOfficialPhoto={heroBlock?.isOfficialPhoto ?? false}
                    showProvenanceCaption={!(heroBlock?.isOfficialPhoto ?? false)}
                  />
                </ImageReveal>
                <div className="sm:col-span-4 flex flex-col justify-between gap-4">
                  <ImageReveal
                    delay={0.12}
                    direction="right"
                    className="border border-[#D8D0C5] bg-[#FFFFFF] p-2.5"
                  >
                    <SmartImage
                      src={BRAND_ASSETS.officialChocolateCenter}
                      alt="Photographie officielle Le Pain Bul — finition chocolat noir"
                      aspectClassName="aspect-[4/5]"
                      isOfficialPhoto
                    />
                    <p className="mt-2 text-[11px] leading-snug text-[#625A52]">
                      Savoir-faire chocolat · Photo officielle Le Pain Bul
                    </p>
                  </ImageReveal>
                  <AnimatedSection
                    delay={0.18}
                    className="border border-[#D8D0C5] bg-[#F4F1EA] p-4 text-xs leading-relaxed text-[#625A52]"
                  >
                    <p className="font-medium text-[#24211E]">Délai conseillé</p>
                    <p className="mt-1">
                      7 à 14 jours avant la date souhaitée selon la complexité de la réalisation.
                    </p>
                  </AnimatedSection>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Types de réalisations */}
        {typesBlock?.visible !== false && (
          <section
            aria-labelledby="types-realisations-heading"
            className="mt-16 pt-14 lg:mt-20 lg:pt-16"
          >
            <AnimatedDivider className="mb-14 lg:mb-16" />
            <AnimatedSection className="max-w-2xl">
              <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
                {typesBlock?.eyebrow || 'Types de réalisations'}
              </p>
              <RevealText
                as="h2"
                id="types-realisations-heading"
                className="mt-2.5 font-serif text-3xl font-normal text-[#24211E] sm:text-4xl"
              >
                {typesBlock?.title || 'Des formats pensés pour chaque occasion'}
              </RevealText>
            </AnimatedSection>

            <StaggeredGrid className="mt-9 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CREATION_TYPES.map((item) => (
                <StaggeredItem
                  key={item.index}
                  className="flex flex-col border border-[#D8D0C5] bg-[#FFFFFF] p-6 transition-colors duration-300 hover:border-[#B89D69]"
                >
                  <span className="tabular-price text-xs font-medium text-[#7C6035]">
                    {item.index}
                  </span>
                  <h3 className="mt-3 font-serif text-2xl font-normal text-[#24211E]">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#625A52]">
                    {item.description}
                  </p>
                </StaggeredItem>
              ))}
            </StaggeredGrid>
          </section>
        )}

        {/* Fonctionnement en 3 étapes */}
        {stepsBlock?.visible !== false && (
          <AnimatedSection
            as="section"
            aria-labelledby="fonctionnement-heading"
            className="mt-14 border border-[#D8D0C5] bg-[#F4F1EA] p-6 sm:p-10 lg:mt-16"
          >
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
              {stepsBlock?.eyebrow || 'Comment fonctionne une demande sur mesure'}
            </p>
            <h2
              id="fonctionnement-heading"
              className="mt-2 font-serif text-3xl font-normal text-[#24211E]"
            >
              {stepsBlock?.title || 'Un accompagnement simple, sans tarif automatique'}
            </h2>

            <StaggeredGrid className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
              {HOW_IT_WORKS_STEPS.map((item) => (
                <StaggeredItem key={item.step} className="border-t border-[#D8D0C5] pt-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                    {item.step}
                  </p>
                  <h3 className="mt-2 font-serif text-xl font-medium text-[#24211E]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#625A52]">{item.description}</p>
                </StaggeredItem>
              ))}
            </StaggeredGrid>
          </AnimatedSection>
        )}

        {/* Formulaire dédié séparé du panier */}
        <section
          id="formulaire-sur-mesure"
          aria-labelledby="form-sur-mesure-heading"
          className="mt-14 grid grid-cols-1 gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-12"
        >
          <div className="lg:col-span-4 space-y-5">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
              {formBlock?.eyebrow || 'Demande personnalisée'}
            </p>
            <h2
              id="form-sur-mesure-heading"
              className="font-serif text-3xl font-normal text-[#24211E]"
            >
              {formBlock?.title || 'Présenter votre projet à l’atelier'}
            </h2>
            <p className="text-sm leading-relaxed text-[#625A52]">
              {formBlock?.subtitle ||
                'Cette demande est entièrement indépendante de votre panier E-Shop. Aucun montant n’est calculé automatiquement et aucun paiement n’est demandé sur cette page.'}
            </p>

            <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-5 text-xs leading-relaxed text-[#625A52]">
              <p className="font-medium text-[#24211E]">Note de démonstration</p>
              <p className="mt-1.5">
                Utilisez librement des coordonnées fictives. Votre demande reçoit une référence
                locale (<code>DEMO-CRM-...</code>) consultable dans l’espace d’administration démo,
                sans envoi d’e-mail ni transmission externe.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 sm:p-10">
              <AnimatePresence mode="wait">
                {submittedRef ? (
                  <motion.div
                    key="custom-submitted"
                    initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.35, ease: LPB_EASE }}
                    className="border border-[#B89D69] bg-[#FAF9F6] p-6 sm:p-8"
                    role="status"
                  >
                    <div className="flex items-center gap-2.5 text-[#7C6035]">
                      <Check className="h-5 w-5" aria-hidden="true" />
                      <p className="text-sm font-semibold">
                        Demande sur mesure enregistrée · Référence {submittedRef}
                      </p>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#24211E]">
                      Votre projet a bien été consigné dans l’espace de démonstration local, séparément
                      du panier et des commandes E-Shop.
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#625A52]">
                      Environnement simulé : aucun devis automatique, aucun tarif et aucun e-mail réel
                      n’ont été générés. Cette demande apparaît immédiatement dans le back-office démo.
                    </p>

                    <div className="mt-6 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSubmittedRef(null)}
                        className="inline-flex min-h-[44px] items-center border border-[#746A60] bg-[#FFFFFF] px-5 py-2.5 text-xs font-medium text-[#24211E] transition-colors hover:bg-[#24211E] hover:text-[#FAF9F6]"
                      >
                        Déposer une nouvelle demande
                      </button>
                      <Link
                        to="/admin"
                        className="inline-flex min-h-[44px] items-center bg-[#24211E] px-5 py-2.5 text-xs font-medium text-[#FAF9F6] transition-colors hover:bg-[#7C6035]"
                      >
                        Voir la demande dans l’Admin démo
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="custom-form"
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.24, ease: LPB_EASE }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="space-y-5"
                  >
                    {Object.keys(errors).length > 0 && (
                      <motion.div
                        role="alert"
                        initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, ease: LPB_EASE }}
                        className="flex items-start gap-2.5 border border-[#B89D69] bg-[#FAF9F6] p-4 text-sm text-[#24211E]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]"
                          aria-hidden="true"
                        />
                        <p>
                          Certains champs requis doivent être complétés ou corrigés. Vos informations
                          saisies ont été conservées.
                        </p>
                      </motion.div>
                    )}

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sm-name" className="block text-xs font-medium text-[#24211E]">
                        Nom complet *
                      </label>
                      <input
                        id="sm-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        aria-invalid={Boolean(errors.fullName)}
                        placeholder="Ex. Salma Benali"
                        className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-[#7C6035]">{errors.fullName}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="sm-phone" className="block text-xs font-medium text-[#24211E]">
                        Téléphone *
                      </label>
                      <input
                        id="sm-phone"
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        aria-invalid={Boolean(errors.phone)}
                        placeholder="+212 6 00 00 00 00"
                        className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                      />
                      {errors.phone && (
                        <p className="mt-1 text-xs text-[#7C6035]">{errors.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sm-email" className="block text-xs font-medium text-[#24211E]">
                        Adresse e-mail (facultatif)
                      </label>
                      <input
                        id="sm-email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        aria-invalid={Boolean(errors.email)}
                        placeholder="nom@exemple.ma"
                        className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-[#7C6035]">{errors.email}</p>
                      )}
                    </div>

                    <div>
                      <label htmlFor="sm-type" className="block text-xs font-medium text-[#24211E]">
                        Type d’événement
                      </label>
                      <select
                        id="sm-type"
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                      >
                        <option>Réception familiale</option>
                        <option>Mariage ou fiançailles</option>
                        <option>Événement d’entreprise</option>
                        <option>Anniversaire & dîner privé</option>
                        <option>Autre événement</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="sm-date" className="block text-xs font-medium text-[#24211E]">
                        Date souhaitée
                      </label>
                      <input
                        id="sm-date"
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                      />
                    </div>

                    <div>
                      <label htmlFor="sm-guests" className="block text-xs font-medium text-[#24211E]">
                        Nombre de personnes
                      </label>
                      <select
                        id="sm-guests"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                      >
                        <option>10 à 20 personnes</option>
                        <option>20 à 40 personnes</option>
                        <option>40 à 80 personnes</option>
                        <option>80 à 150 personnes</option>
                        <option>Plus de 150 personnes</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="sm-notes" className="block text-xs font-medium text-[#24211E]">
                      Description du besoin *
                    </label>
                    <textarea
                      id="sm-notes"
                      rows={4}
                      required
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      aria-invalid={Boolean(errors.notes)}
                      placeholder="Précisez vos envies de saveurs (chocolat noir, vanille, praliné, fruits…), le format souhaité ou toute contrainte particulière."
                      className="mt-1.5 w-full border border-[#746A60] bg-[#FAF9F6] p-3.5 text-sm text-[#24211E]"
                    />
                    {errors.notes && <p className="mt-1 text-xs text-[#7C6035]">{errors.notes}</p>}
                  </div>

                  {/* Visuel de référence facultatif */}
                  <div>
                    <label
                      htmlFor="sm-reference-image"
                      className="block text-xs font-medium text-[#24211E]"
                    >
                      Visuel de référence (facultatif)
                    </label>
                    <div className="mt-1.5 border border-dashed border-[#746A60] bg-[#FAF9F6] p-4">
                      {referenceImageName ? (
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            {referenceImagePreview && (
                              <img
                                src={referenceImagePreview}
                                alt="Aperçu du visuel de référence"
                                className="h-14 w-14 border border-[#D8D0C5] object-cover"
                              />
                            )}
                            <div>
                              <p className="text-sm font-medium text-[#24211E]">
                                {referenceImageName}
                              </p>
                              <p className="text-xs text-[#625A52]">
                                Fichier conservé localement dans la démonstration uniquement.
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={clearReferenceImage}
                            className="inline-flex min-h-[38px] items-center gap-1.5 border border-[#D8D0C5] bg-[#FFFFFF] px-3 py-1.5 text-xs font-medium text-[#24211E] hover:border-[#24211E]"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Retirer</span>
                          </button>
                        </div>
                      ) : (
                        <label
                          htmlFor="sm-reference-image"
                          className="flex cursor-pointer flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <span className="flex items-center gap-2.5 text-sm text-[#24211E]">
                            <ImagePlus
                              className="h-4 w-4 text-[#7C6035]"
                              strokeWidth={1.75}
                              aria-hidden="true"
                            />
                            <span>Joindre une photo d’inspiration (JPG, PNG, WebP)</span>
                          </span>
                          <span className="text-xs text-[#625A52]">Traitement local uniquement</span>
                        </label>
                      )}
                      <input
                        ref={fileInputRef}
                        id="sm-reference-image"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="sr-only"
                      />
                    </div>
                    {errors.referenceImage && (
                      <p className="mt-1 text-xs text-[#7C6035]">{errors.referenceImage}</p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                    <button
                      type="submit"
                      className="inline-flex min-h-[48px] w-full items-center justify-center bg-[#24211E] px-7 py-3.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#7C6035] sm:w-auto"
                    >
                      Envoyer ma demande sur mesure
                    </button>
                    <p className="text-xs text-[#625A52]">
                      Aucun engagement tarifaire ni paiement en ligne.
                    </p>
                  </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
