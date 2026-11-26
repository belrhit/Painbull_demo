import React from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useLpbStore } from '../store/LpbStoreContext';

interface LegalPageProps {
  variant: 'mentions' | 'cgv' | 'confidentialite';
}

export const LegalPage: React.FC<LegalPageProps> = ({ variant }) => {
  const { state } = useLpbStore();
  const { boutique } = state.settings;

  const titles = {
    mentions: 'Mentions légales',
    cgv: 'Conditions générales de vente',
    confidentialite: 'Politique de confidentialité',
  };

  return (
    <div className="bg-[#FAF9F6] py-12 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[860px] px-4 sm:px-6 lg:px-10">
        <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#7C6035]">
          Informations réglementaires provisoires · LE PAIN BUL
        </p>
        <h1 className="mt-3 font-serif text-4xl font-normal text-[#24211E] sm:text-5xl">
          {titles[variant]}
        </h1>

        {/* Bandeau explicite : contenu provisoire non validé juridiquement */}
        <div
          role="note"
          className="mt-6 flex items-start gap-3 border border-[#B89D69] bg-[#F4F1EA] p-4 sm:p-5"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#7C6035]" aria-hidden="true" />
          <div className="text-sm leading-relaxed text-[#24211E]">
            <p className="font-semibold">
              Document provisoire de démonstration — Non validé juridiquement
            </p>
            <p className="mt-1 text-xs text-[#625A52]">
              Le texte ci-dessous constitue une structure de travail destinée à la présentation du
              parcours digital LE PAIN BUL. Il devra faire l’objet d’une rédaction et d’une
              validation juridique dédiées avant toute mise en ligne officielle.
            </p>
          </div>
        </div>

        <div className="mt-8 space-y-8 border-t border-[#D8D0C5] pt-8 text-[15px] leading-relaxed text-[#625A52]">
          {variant === 'mentions' && (
            <>
              <section className="space-y-2">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  1. Éditeur et point de vente (Phase 1)
                </h2>
                <p>
                  Le présent site est une démonstration interactive dédiée à la Maison{' '}
                  <strong className="font-medium text-[#24211E]">LE PAIN BUL</strong>, pâtisserie
                  établie à Rabat depuis 1928.
                </p>
                <p>
                  <strong className="font-medium text-[#24211E]">Boutique unique Phase 1 :</strong>{' '}
                  {boutique.title}, {boutique.addressLine1}, {boutique.addressLine2}.
                  <br />
                  Horaires de référence : {boutique.hoursPrimary} ({boutique.hoursValidationNote}).
                  <br />
                  Téléphone : {boutique.phone} — Courriel de démonstration : {boutique.email}.
                </p>
                <p className="text-xs text-[#625A52]">
                  Les mentions sociales complètes (forme juridique, RC, ICE, identifiant fiscal et
                  directeur de publication) seront insérées lors de la validation juridique finale.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  2. Propriété intellectuelle & visuels
                </h2>
                <p>
                  Le logotype original et les photographies identifiées comme « Photographie
                  officielle Le Pain Bul » sont la propriété de la Maison. Les autres visuels
                  présents dans cette démonstration sont des photographies d’illustration temporaires
                  clairement signalées à titre de maquette éditoriale.
                </p>
              </section>
            </>
          )}

          {variant === 'cgv' && (
            <>
              <section className="space-y-2">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  1. Objet et champ d’application provisoire
                </h2>
                <p>
                  Les présentes conditions encadrent à titre indicatif les commandes passées en mode
                  invité (sans création de compte client) sur l’E-Shop de démonstration LE PAIN BUL.
                  Les prix affichés en Dirhams Marocains (MAD) sont des montants d’exemple non
                  contractuels, configurables dans la démonstration.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  2. Modalités de commande, retrait et livraison
                </h2>
                <p>
                  Chaque produit dispose de règles de préparation et de disponibilité propres. Les
                  dates et créneaux proposés lors de la commande sont paramétrés indépendamment des
                  horaires d’ouverture de la boutique. Les frais éventuels de livraison par zone à
                  Rabat sont indiqués avant la confirmation finale.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  3. Paiement à la réception uniquement
                </h2>
                <p>
                  Aucun paiement en ligne par carte bancaire ou prestataire externe n’est proposé
                  dans cette version. Le règlement des commandes confirmées s’effectue exclusivement
                  à la réception (au comptoir en cas de retrait ou lors de la remise en livraison).
                  Dans cet environnement de démonstration, la confirmation (<code>DEMO-LPB-...</code>
                  ) est purement simulée.
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  4. Créations sur mesure
                </h2>
                <p>
                  Les demandes transmises via la page « Créations sur mesure » (
                  <code>DEMO-CRM-...</code>) sont distinctes des commandes E-Shop et ne constituent ni
                  un devis automatique ni une commande ferme.
                </p>
              </section>
            </>
          )}

          {variant === 'confidentialite' && (
            <>
              <section className="space-y-2">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  1. Stockage strictement local en mode démonstration
                </h2>
                <p>
                  Cette démonstration frontend autonome ne transmet aucune donnée vers un serveur
                  distant, une base de données externe ou un service d’envoi d’e-mails.
                </p>
                <p>
                  Les paniers, commandes simulées (<code>DEMO-LPB-...</code>), demandes sur mesure (
                  <code>DEMO-CRM-...</code>) et messages de contact (<code>DEMO-MSG-...</code>) sont
                  enregistrés dans des collections distinctes au sein du stockage local de votre
                  navigateur (<code>localStorage</code>).
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  2. Données de test & effacement
                </h2>
                <p>
                  Nous vous invitons à n’utiliser que des coordonnées fictives lors de vos essais.
                  Vous pouvez effacer l’intégralité des données locales à tout moment en cliquant sur
                  « Réinitialiser les données » depuis l’
                  <Link
                    to="/admin"
                    className="text-[#24211E] underline decoration-[#B89D69] underline-offset-4 hover:text-[#7C6035]"
                  >
                    espace d’administration démo
                  </Link>
                  .
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="font-serif text-2xl font-normal text-[#24211E]">
                  3. Mise en conformité avant mise en production
                </h2>
                <p>
                  Avant toute ouverture au public, cette politique devra être complétée conformément à
                  la réglementation applicable en matière de protection des données personnelles au
                  Maroc (loi n° 09-08 et déclarations CNDP le cas échéant).
                </p>
              </section>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
