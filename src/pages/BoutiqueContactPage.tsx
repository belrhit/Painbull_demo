import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Check, Clock, MapPin, MessageCircle, Phone } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BRAND_ASSETS } from '../data/initialData';
import { useLpbStore } from '../store/LpbStoreContext';
import { useCmsPage } from '../hooks/useCmsPage';
import { SmartImage } from '../components/shared/SmartImage';
import { AnimatedSection, ImageReveal, LPB_EASE, RevealText } from '../components/motion';

interface ContactErrors {
  fullName?: string;
  email?: string;
  message?: string;
}

export const BoutiqueContactPage: React.FC = () => {
  const { state, submitContactMessage } = useLpbStore();
  const prefersReduced = useReducedMotion();
  const { getSection } = useCmsPage('boutique-contact');
  const headerBlock = getSection('bc-header');
  const infoBlock = getSection('bc-info');
  const formBlock = getSection('bc-form');
  const { boutique, fulfillment } = state.settings;
  const whatsappNumber = boutique.whatsappNumber.trim();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('Information boutique & retrait');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [sentId, setSentId] = useState<string | null>(null);

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = 'Veuillez renseigner votre nom complet.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      next.email = 'Veuillez renseigner une adresse e-mail valide.';
    }
    if (message.trim().length < 10) {
      next.message = 'Veuillez préciser votre demande (au moins 10 caractères).';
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
    const saved = submitContactMessage({
      fullName: fullName.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      subject,
      message: message.trim(),
    });
    setSentId(saved.id);
    setFullName('');
    setEmail('');
    setPhone('');
    setMessage('');
  };

  const cleanWhatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/[^\d]/g, '')}`
    : '';

  return (
    <div className="bg-[#FAF9F6] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 lg:px-10">
        {headerBlock?.visible !== false && (
          <div className="max-w-3xl">
            <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
              {headerBlock?.eyebrow || 'Boutique unique & Contact · Rabat'}
            </p>
            <RevealText
              as="h1"
              immediate
              className="mt-3 font-serif text-4xl font-normal text-[#24211E] sm:text-5xl"
            >
              {headerBlock?.title || 'Nous rendre visite à Rabat'}
            </RevealText>
            <p className="mt-4 text-[15px] leading-relaxed text-[#625A52]">
              {headerBlock?.subtitle || boutique.pickupNote}
            </p>
          </div>
        )}

        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Colonne gauche : photographie & informations officielles Phase 1 */}
          {infoBlock?.visible !== false && (
            <div className="lg:col-span-6 space-y-6">
              <ImageReveal parallax className="border border-[#D8D0C5] bg-[#FFFFFF] p-2.5">
                <SmartImage
                  src={infoBlock?.imageUrl || BRAND_ASSETS.tempBoutiqueRabat}
                  alt={
                    infoBlock?.imageAlt ||
                    'Intérieur architectural d’une boutique de pâtisserie à Rabat'
                  }
                  aspectClassName="aspect-[4/3]"
                  isOfficialPhoto={infoBlock?.isOfficialPhoto ?? false}
                  showProvenanceCaption={!(infoBlock?.isOfficialPhoto ?? false)}
                />
              </ImageReveal>

            <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 space-y-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                    <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Adresse unique (Phase 1)</span>
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#24211E]">{boutique.title}</p>
                  <p className="mt-1 text-sm text-[#625A52]">{boutique.addressLine1}</p>
                  <p className="text-sm text-[#625A52]">{boutique.addressLine2}</p>
                </div>

                <div>
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Horaires de référence</span>
                  </p>
                  <p className="mt-2 text-sm font-medium text-[#24211E]">{boutique.hoursPrimary}</p>
                  <p className="mt-1 text-xs italic text-[#7C6035]">
                    {boutique.hoursValidationNote}
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#625A52]">
                    {boutique.hoursSecondary}
                  </p>
                </div>
              </div>

              <div className="border-t border-[#D8D0C5] pt-5 flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-1 text-sm">
                  <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#7C6035]">
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Coordonnées</span>
                  </p>
                  <p className="text-[#24211E]">
                    <a
                      href={`tel:${boutique.phone.replace(/\s+/g, '')}`}
                      className="hover:text-[#7C6035] transition-colors"
                    >
                      {boutique.phone}
                    </a>
                  </p>
                  <p className="text-[#625A52]">
                    <a
                      href={`mailto:${boutique.email}`}
                      className="hover:text-[#7C6035] transition-colors"
                    >
                      {boutique.email}
                    </a>
                  </p>
                </div>

                {whatsappNumber && (
                  <a
                    href={cleanWhatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 border border-[#746A60] bg-[#FAF9F6] px-4 py-2 text-xs font-medium text-[#24211E] hover:border-[#24211E] hover:bg-[#F4F1EA]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#7C6035]" aria-hidden="true" />
                    <span>WhatsApp officiel</span>
                  </a>
                )}
              </div>

              <div className="border-t border-[#D8D0C5] pt-4 text-xs text-[#625A52] space-y-1">
                <p>
                  <strong className="font-medium text-[#24211E]">Services E-Shop actifs :</strong>{' '}
                  {fulfillment.pickupEnabled && fulfillment.deliveryEnabled
                    ? 'Retrait en boutique et livraison à Rabat (créneaux dédiés au checkout).'
                    : fulfillment.pickupEnabled
                      ? 'Retrait en boutique uniquement (créneaux dédiés au checkout).'
                      : fulfillment.deliveryEnabled
                        ? 'Livraison à Rabat uniquement (créneaux dédiés au checkout).'
                        : 'Aucun service de commande en ligne activé actuellement.'}
                </p>
                <p>
                  Pour un gâteau d’événement ou une pièce montée, utilisez le{' '}
                  <Link
                    to="/creations-sur-mesure"
                    className="text-[#24211E] underline decoration-[#B89D69] underline-offset-4 hover:text-[#7C6035]"
                  >
                    formulaire dédié aux créations sur mesure
                  </Link>
                  .
                </p>
              </div>
            </div>
            </div>
          )}

          {/* Colonne droite : formulaire de contact local (collection distincte DEMO-MSG) */}
          {formBlock?.visible !== false && (
            <AnimatedSection delay={0.1} className="lg:col-span-6">
              <div className="border border-[#D8D0C5] bg-[#FFFFFF] p-6 sm:p-10">
                <h2 className="font-serif text-3xl font-normal text-[#24211E]">
                  {formBlock?.title || 'Écrire à la Maison'}
                </h2>
                <p className="mt-2 text-sm text-[#625A52]">
                  {formBlock?.subtitle ||
                    'Une question sur une création, les allergènes ou votre passage en boutique ? Laissez-nous un message.'}
                </p>

              <AnimatePresence mode="wait">
                {sentId ? (
                  <motion.div
                    key="contact-sent"
                    initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.32, ease: LPB_EASE }}
                    className="mt-8 border border-[#B89D69] bg-[#FAF9F6] p-6"
                    role="status"
                  >
                    <div className="flex items-center gap-2 text-[#7C6035]">
                      <Check className="h-5 w-5" aria-hidden="true" />
                      <p className="text-sm font-semibold">Message enregistré ({sentId})</p>
                    </div>
                    <p className="mt-2 text-sm leading-relaxed text-[#24211E]">
                      Votre message a été conservé dans la collection locale de démonstration,
                      indépendamment des commandes et des demandes sur mesure.
                    </p>
                    <p className="mt-2 text-xs text-[#625A52]">
                      Simulation locale : aucun e-mail réel n’a été expédié et aucune donnée n’est
                      transmise hors de votre navigateur.
                    </p>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setSentId(null)}
                        className="inline-flex min-h-[42px] items-center border border-[#746A60] bg-[#FFFFFF] px-5 py-2 text-xs font-medium text-[#24211E] hover:bg-[#24211E] hover:text-[#FAF9F6] transition-colors"
                      >
                        Envoyer un nouveau message
                      </button>
                      <Link
                        to="/admin"
                        className="inline-flex min-h-[42px] items-center bg-[#24211E] px-5 py-2 text-xs font-medium text-[#FAF9F6] hover:bg-[#7C6035] transition-colors"
                      >
                        Voir dans l’Admin démo
                      </Link>
                    </div>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form"
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.22, ease: LPB_EASE }}
                    onSubmit={handleSubmit}
                    noValidate
                    className="mt-7 space-y-5"
                  >
                    {Object.keys(errors).length > 0 && (
                      <motion.div
                        role="alert"
                        initial={prefersReduced ? false : { opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22, ease: LPB_EASE }}
                        className="flex items-start gap-2.5 border border-[#B89D69] bg-[#FAF9F6] p-3.5 text-xs text-[#24211E]"
                      >
                        <AlertCircle
                          className="mt-0.5 h-4 w-4 shrink-0 text-[#7C6035]"
                          aria-hidden="true"
                        />
                        <p>
                          Veuillez corriger les champs signalés ci-dessous. Vos saisies sont
                          conservées.
                        </p>
                      </motion.div>
                    )}

                  <div>
                    <label htmlFor="c-name" className="block text-xs font-medium text-[#24211E]">
                      Nom complet *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      aria-invalid={Boolean(errors.fullName)}
                      placeholder="Ex. Youssef El Mansouri"
                      className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                    />
                    {errors.fullName && (
                      <p className="mt-1 text-xs text-[#7C6035]">{errors.fullName}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-email" className="block text-xs font-medium text-[#24211E]">
                        E-mail *
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        required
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
                      <label htmlFor="c-phone" className="block text-xs font-medium text-[#24211E]">
                        Téléphone (facultatif)
                      </label>
                      <input
                        id="c-phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+212 6 00 00 00 00"
                        className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="c-subject" className="block text-xs font-medium text-[#24211E]">
                      Objet
                    </label>
                    <select
                      id="c-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="mt-1.5 min-h-[44px] w-full border border-[#746A60] bg-[#FAF9F6] px-3.5 text-sm text-[#24211E]"
                    >
                      <option>Information boutique & retrait</option>
                      <option>Question sur les allergènes</option>
                      <option>Demande professionnelle</option>
                      <option>Autre demande</option>
                    </select>
                  </div>

                  <div>
                    <label htmlFor="c-message" className="block text-xs font-medium text-[#24211E]">
                      Message *
                    </label>
                    <textarea
                      id="c-message"
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      aria-invalid={Boolean(errors.message)}
                      placeholder="Votre question à l’équipe de la boutique…"
                      className="mt-1.5 w-full border border-[#746A60] bg-[#FAF9F6] p-3.5 text-sm text-[#24211E]"
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs text-[#7C6035]">{errors.message}</p>
                    )}
                  </div>

                  <p className="text-xs text-[#625A52]">
                    Démonstration locale : privilégiez des coordonnées fictives ; aucune donnée
                    n’est envoyée vers un service externe.
                  </p>

                  <button
                    type="submit"
                    className="inline-flex min-h-[48px] items-center justify-center bg-[#24211E] px-7 py-3.5 text-sm font-medium text-[#FAF9F6] transition-colors hover:bg-[#7C6035]"
                  >
                    Envoyer le message
                  </button>
                  </motion.form>
                )}
              </AnimatePresence>
              </div>
            </AnimatedSection>
          )}
        </div>
      </div>
    </div>
  );
};
