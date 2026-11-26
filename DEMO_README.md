# LE PAIN BUL — Démo Frontend & Back-Office (`le-pain-bul-demo`)

Démonstration interactive complète pour la présentation digitale de la Maison **LE PAIN BUL**, pâtisserie établie à Rabat depuis 1928.

## Procédure de lancement local

```bash
npm install
npm run dev
```

Pour générer le build de production :

```bash
npm run build
npm run lint
```

> **Note environnement :** le serveur de prévisualisation de l'environnement utilise le port `3000`. En exécution locale autonome, il est possible de lancer Vite sur le port souhaité via `npx vite --port 3200`.

---

## Routes navigables

### Site public
- `/` — Accueil éditorial (8 sections prédéfinies pilotables via le CMS)
- `/e-shop` — Catalogue interactif (16 produits de démonstration, recherche, filtres, tri, grille responsive 1/2/3/4 colonnes dès 992 px, modale produit obligatoire sans page produit publique)
- `/panier` — Panier persistant avec vérification de compatibilité des créneaux/modes/dates
- `/commander` — Checkout invité en 6 étapes, **paiement à la réception uniquement**
- `/commande/confirmee` — Écran de confirmation simulée (`DEMO-LPB-...`)
- `/creations-sur-mesure` — Présentation commerciale et formulaire dédié (`DEMO-CRM-...`), totalement séparé du panier et sans devis automatique
- `/notre-maison` — Héritage à Rabat depuis 1928 et savoir-faire
- `/boutique-contact` — Boutique unique Phase 1 (*10 Avenue Amir Moulay Abdellah, Rabat 10000, Maroc*), horaires de référence sous réserve de validation client et formulaire de contact local (`DEMO-MSG-...`)
- `/faq` — Questions fréquentes filtrables et adaptées automatiquement aux services actifs
- `/mentions-legales`, `/cgv`, `/confidentialite` — Pages légales provisoires explicitement signalées comme non validées juridiquement

### Back-office de démonstration (`/admin`)
- **Tableau de bord** (`/admin`) — Indicateurs calculés localement (commandes démo, montant en MAD, commandes à préparer, demandes sur mesure, produits publiés)
- **Produits** (`/admin?tab=products`) — Création, modification, variantes, prix en MAD, délais, visibilité, disponibilité et choix d’images depuis la médiathèque
- **Commandes** (`/admin?tab=orders`) — Vue Liste et vue Kanban de préparation avec gestion strictement séparée de 3 statuts : *Statut de commande*, *Statut de préparation / livraison* et *Statut de paiement (à la réception)*
- **Demandes sur mesure & Messages** (`/admin?tab=custom-requests`) — Consultation, statuts, notes internes et historique local sans conversion automatique en commande ni devis
- **Pages & contenus (CMS)** (`/admin?tab=cms`) — Édition des 5 pages prédéfinies (*Accueil, Notre Maison, Créations sur mesure, Boutique & Contact, FAQ*) : textes, images, ordre (glisser-déposer ou flèches), brouillon, prévisualisation (`?preview=draft`), publication et restauration de révisions locales
- **Médiathèque** (`/admin?tab=media`) — Recherche, distinction médias publics/privés, textes alternatifs, import local compressé sous 200 Ko et protection contre la suppression d’un média référencé
- **Paramètres** (`/admin?tab=settings`) — Services actifs (retrait / livraison), zones, frais, créneaux indépendants des horaires boutique, dates bloquées, coordonnées officielles (WhatsApp masqué par défaut tant que vide) et barre d’annonce
- **Données démo** (`/admin?tab=data`) — Persistance versionnée `lpb-demo:v1`, synchronisation multi-onglets, réinitialisation avec confirmation, état propre rendez-vous client, chargement d’exemples, export JSON et import JSON avec validation de schéma

---

## Limites explicites de cette démonstration

1. **Données strictement locales au navigateur :** l’ensemble des données est stocké dans `localStorage` sous la clé versionnée `lpb-demo:v1`. Aucun serveur distant, aucune base de données et aucun stockage Cloudflare R2 ne sont connectés.
2. **Aucune commande réelle ni transmission boutique :** les confirmations `DEMO-LPB-...`, demandes `DEMO-CRM-...` et messages `DEMO-MSG-...` sont purement simulés. Aucun e-mail ni SMS n’est envoyé.
3. **Aucun paiement en ligne :** aucun module Stripe, CMI, carte bancaire ou PayPal n’est intégré. Le parcours applique exclusivement le **paiement à la réception**.
4. **Accès ADMIN non sécurisé (Mode démonstration) :** la route `/admin` offre un accès simulé ouvert pour faciliter la démonstration client. Le produit final s’appuiera sur **Supabase Auth** et des protections serveur dédiées.
5. **Contenus, tarifs et mentions provisoires :** les noms/prix non confirmés en MAD, les données initiales marquées « Exemple simulé », les horaires de référence (`06h00 – 22h30`, *sous réserve de validation client*), les visuels d’illustration temporaires et les textes légaux restent soumis à validation finale de la Maison LE PAIN BUL avant toute mise en production.
