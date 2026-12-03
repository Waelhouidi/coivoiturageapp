# GreenMobility — Documentation complète du projet (Sujet 02)

> **Plateforme de covoiturage et de mobilité durable pour étudiants**  
> **Établissement :** Polytechnique Sousse — Année universitaire 2026–2027  
> **Encadrement :** Dr Jihen Khalfallah  
> **Technologies :** HTML5, CSS3, Vanilla JavaScript, `LocalStorage`, SVG, GSAP & ScrollTrigger

---

## 1. Comment lancer le projet (pour débutant)

1. **Méthode directe :** ouvrez le dossier `greenmobility/` et double-cliquez sur `index.html`. Le site fonctionne même sans serveur car les scripts utilisent `<script defer>` classiques (pas de modules ES6 bloqués par `file://`).
2. **Méthode serveur local (recommandée) :**
   ```bash
   python -m http.server 8080 --bind 127.0.0.1 --directory greenmobility
   ```
   Puis ouvrez `http://127.0.0.1:8080/index.html`.
3. **Remettre les données à zéro :** sur la page **Mes trajets et statistiques** (`mes-trajets.html`), cliquez sur **« ↺ Réinitialiser les données de démo »** (`#reset-demo-btn`), ce qui appelle `resetDemoData()` dans `js/storage.js`.

---

## 2. Architecture des fichiers

```text
greenmobility/
├── index.html          # Page 1 : Accueil
├── rechercher.html     # Page 2 : Rechercher un trajet
├── proposer.html       # Page 3 : Proposer un trajet
├── reserver.html       # Page 4 : Réserver un trajet
├── mes-trajets.html    # Page 5 : Mes trajets et statistiques
├── README.md           # Documentation détaillée du projet
├── css/
│   └── styles.css      # Design responsive (Grid/Flexbox), thème clair/sombre, animations
├── assets/
│   ├── logodapp (1).png                           # Logo de l'application et favicon
│   ├── 0_Holiday_Vacation_3840x2160.mp4           # Vidéo d'arrière-plan de la bannière hero
│   ├── freesvgmaps-tunisia-tOKzMzMBPEQt_Ad4-#000000.svg  # Carte vectorielle de la Tunisie
│   ├── euro.png                                   # Icône budget
│   ├── planete-terre.png                          # Icône CO2 / planète
│   ├── location-de-voiture.png                    # Icône trajets proposés
│   ├── assis-sur-une-chaise.png                   # Icône places disponibles
│   └── hero-carpool.svg                           # Poster de secours pour la vidéo
└── js/
    ├── data.js             # Données initiales (tableaux d'objets) + calcul de distance
    ├── storage.js          # Persistance dans LocalStorage
    ├── common.js           # Utilitaires partagés, thème clair/sombre, formules CO2, menu mobile
    ├── home.js             # Logique dynamique de la page d'accueil
    ├── home-animations.js  # Animations au défilement (GSAP ScrollTrigger & IntersectionObserver)
    ├── route-explorer.js   # Section interactive "Où voulez-vous aller ?" + carte SVG Tunisie
    ├── search.js           # Filtrage, tri et fiche détaillée sur rechercher.html
    ├── offer.js            # Publication, validation, aperçu et édition/retrait sur proposer.html
    ├── book.js             # Réservation simulée, anti-doublon et calcul TND sur reserver.html
    ├── my-trips.js         # Listes, annulation, statistiques et graphiques SVG/CSS
    └── footer-story.js     # Footer cinématique Jour → Crépuscule → Nuit (GSAP ScrollTrigger)
```

---

## 3. Correspondance détaillée entre le cahier des charges et le code

Cette section explique **partie par partie** où se trouve chaque exigence du sujet dans le code, quelles **sections HTML**, **classes CSS** et **fonctions JavaScript** la réalisent, et comment elles fonctionnent.

---

### Objectif du projet (Cadre général et simulation locale)

| Exigence du cahier des charges | Fichiers / Fonctions / Sections correspondantes | Explication pour un débutant |
| :--- | :--- | :--- |
| HTML5 sémantique, CSS3 responsive, JavaScript interactif | `*.html`, `css/styles.css`, `js/*.js` | Chaque page utilise des balises sémantiques (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<aside>`, `<footer>`). |
| Données fictives sans API serveur ni authentification/paiement/GPS réels | `js/data.js` (`INITIAL_RIDES`, `INITIAL_RESERVATIONS`), `js/storage.js` (`LocalStorage`), `reserver.html` (encart `.alert-info` *« Simulation sans paiement »*) | Aucun appel réseau vers un serveur n'est effectué. Toutes les données vivent dans le navigateur via `localStorage.getItem()` / `localStorage.setItem()`. |

---

### Partie 1 — Page d'accueil (`index.html`, `js/home.js`, `js/home-animations.js`, `js/route-explorer.js`)

#### A. Contenu de la page
| Exigence | Section HTML / ID | Fonctions JS & explication |
| :--- | :--- | :--- |
| **En-tête** : logo et navigation (Accueil, Rechercher un trajet, Proposer un trajet, Réserver, Mes trajets et statistiques) | `<header class="site-header">` et `<nav id="main-nav">` dans les 5 fichiers `.html` (ex. `index.html`) | `initThemeAndNavigation()` dans `js/common.js` gère l'ouverture/fermeture du menu burger mobile (`#nav-toggle`) et le bouton thème (`#theme-toggle`). Le logo utilise `assets/logodapp%20(1).png` (également en `<link rel="icon">`). |
| **Bannière principale** avec slogan, visuel et bouton « Rechercher un trajet » | `<section id="hero-section" class="hero hero-video-bg">` avec `<video class="hero-bg-video">` (`assets/0_Holiday_Vacation_3840x2160.mp4`), titre `<h1>` et `<form id="hero-search-form">` (bouton **« Rechercher un trajet → »**) | `initHeroSearch(rides)` dans `js/home.js` remplit les listes `#hero-dep` / `#hero-dest`, gère l'inversion (`#hero-swap-btn`) et redirige vers `rechercher.html?dep=...&dest=...&date=...`. `initHeroAnimations(hasGsap)` dans `js/home-animations.js` anime l'entrée au chargement et la parallaxe au scroll. |
| **Présentation des avantages du covoiturage étudiant** | `<section id="benefits-section" class="section benefits-section">` avec 3 cartes `<article class="card card-interactive">` (icônes `assets/euro.png` et `assets/planete-terre.png`) | `initBenefitsAnimations(hasGsap)` dans `js/home-animations.js` révèle les 3 cartes de façon échelonnée et applique une parallaxe douce à `.benefits-parallax-bg`. |
| **Trajets populaires** | `<section id="featured-section">` et `<div id="featured-carousel">` | `renderCarousel(rides)` dans `js/home.js` génère dynamiquement les slides à partir des trajets marqués `featured: true` (ou disponibles). |
| **Chiffres clés simulés** (trajets proposés, places disponibles, émissions évitées) | `<section id="kpi-section">` : `#kpi-rides-count`, `#kpi-seats-count`, `#kpi-co2-count` (icônes `location-de-voiture.png`, `assis-sur-une-chaise.png`, `planete-terre.png`) | `renderKpis(rides, reservations)` dans `js/home.js` calcule dynamiquement le nombre de trajets actifs, la somme des places restantes et le CO₂ cumulé via `estimateCo2SavedKg()`. `initKpiAnimations(hasGsap)` + `animateCounterValue(el, durationMs)` dans `js/home-animations.js` animent les compteurs de `0` jusqu'à leur valeur réelle. |

#### B. Exigences CSS & JavaScript (Page d'accueil)
- **Mise en page responsive Grid/Flexbox & cartes homogènes :** `.grid-3`, `.carousel-slide`, `.ride-card`, `.header-inner` dans `css/styles.css`.
- **Transitions sur boutons, cartes et navigation :** `--transition-fast` sur `.btn`, `.card-interactive:hover`, `.nav-link:hover`.
- **Carrousel manuel ou automatique :** dans `js/home.js` :
  - `renderCarousel(rides)` construit les slides et les points `#carousel-dots` ;
  - `goToSlide(index)` fait glisser `#carousel-track` avec `translateX(-...)` et émet l'événement `gm:carouselSlide` ;
  - `startAutoPlay()` / `stopAutoPlay()` gèrent le défilement automatique toutes les 5 secondes, la pause au survol de la souris (`mouseenter`/`mouseleave`) et le bouton `#carousel-toggle`.
- **Affichage dynamique des trajets récents :** `renderRecentRides(rides)` dans `js/home.js` filtre les trajets non passés, les trie chronologiquement et injecte les 6 prochains trajets dans `#recent-rides-grid`. `initRecentTripsAnimations()` dans `js/home-animations.js` révèle progressivement chaque carte via `IntersectionObserver`.
- **Bonus intégrés sur l'accueil :**
  - **Explorateur interactif « Où voulez-vous aller ? »** (`#route-explorer-section` & `js/route-explorer.js`) : `buildUniqueRoutes(rides)`, `renderTable()`, `renderCityChips()`, `renderCityMarkers(depKey, destKey)` et `updateMap()` tracent les itinéraires sur la carte SVG officielle de Tunisie avec animation `stroke-dasharray` / `stroke-dashoffset`.
  - **Footer cinématique Jour → Crépuscule → Nuit** (`#story-footer-mount` & `js/footer-story.js`) : `buildFooterMarkup()`, `initStoryFooter()` et `updateHud(container, progress)` avec GSAP ScrollTrigger.

---

### Partie 2 — Page rechercher un trajet (`rechercher.html` & `js/search.js`)

#### A. Contenu de la page
| Exigence | Section HTML / ID | Fonctions JS & explication |
| :--- | :--- | :--- |
| **Catalogue d'au moins 12 trajets fictifs** (départ, destination, date, heure, prix, conducteur, places restantes) | `<div id="rides-catalog" class="grid-3">` | `INITIAL_RIDES` dans `js/data.js` fournit **14 trajets à venir** (+ 1 trajet passé pour l'historique). `getRides()` dans `js/storage.js` les charge depuis `LocalStorage`. |
| **Barre de recherche et filtres** (départ, destination, date, prix max) | `<form id="search-filters-form" class="filters-panel">` : `#filter-keyword`, `#filter-departure`, `#filter-destination`, `#filter-date`, `#filter-max-price` | `populateSelectOptions(rides)` remplit automatiquement les menus déroulants des villes présentes dans le catalogue. Les événements `input` et `change` appellent `applyFiltersAndSort()`. |
| **Tri par prix ou date et compteur de résultats** | `#sort-select` (`date-asc`, `date-desc`, `price-asc`, `price-desc`) et `#results-count` | `applyFiltersAndSort()` met à jour `#results-count` (`"1 trajet..."` ou `"N trajets trouvés"`). |
| **Accès à une fiche détaillée** (point de rencontre, horaires, conditions, places disponibles) | `<div id="ride-detail-modal" class="modal-backdrop">` (`#modal-ride-ref`, `#modal-ride-title`, `#modal-ride-body`, `#modal-close-btn`) | `openDetailModal(rideId)` affiche toutes les informations du trajet sélectionné (y compris véhicule, distance, CO₂ évité et bouton **« Réserver ce trajet »**). `closeDetailModal()` ferme la fenêtre (bouton `×`, clic extérieur ou touche `Échap`). |

#### B. Exigences CSS & JavaScript (Recherche)
- **Cartes responsive & badges de disponibilité :** `.filters-grid`, `.ride-card` et les badges calculés par `getAvailabilityBadge(ride)` dans `js/common.js` (`.badge-success` pour disponible, `.badge-warning` pour *Dernière place*, `.badge-danger` pour *Complet*).
- **Filtrage et tri natifs :** `applyFiltersAndSort()` dans `js/search.js` combine les 5 critères avec **`Array.prototype.filter()`** puis trie avec **`Array.prototype.sort()`**.
- **Message « Aucun trajet trouvé » & réinitialisation :** `renderCatalog(rides)` affiche `<div id="empty-results" class="empty-state">` quand le tableau filtré est vide. `resetFilters()` (lié aux boutons `#reset-filters-btn` et `#empty-reset-btn`) vide tous les champs et réaffiche tout le catalogue.

---

### Partie 3 — Page proposer un trajet (`proposer.html` & `js/offer.js`)

#### A. Contenu & CSS de la page
| Exigence | Section HTML / ID | Explication |
| :--- | :--- | :--- |
| **Formulaire organisé en 3 sections** | `<form id="offer-form">` :<br>1. `#sec-driver` (`#driver-name`, `#driver-email`, `#vehicle`)<br>2. `#sec-route` (`#departure`, `#destination`, `#ride-date`, `#ride-time`, `#meeting-point`, `#cities-datalist`)<br>3. `#sec-pricing` (`#seats` de 1 à 4, `#price-tnd`, `#conditions`) | Chaque section utilise `<section class="form-section">` et `.form-grid` (2 colonnes sur ordinateur, 1 colonne sur mobile). Les messages d'erreur `#err-...` sont visibles directement sous chaque champ. |
| **Récapitulatif avant publication** | `<aside class="sticky-summary">` -> `#offer-preview-card` (`#preview-details`, `#preview-confirm-box`, `#confirm-publish-btn`, `#edit-draft-btn`) | Le panneau latéral se met à jour en direct pendant la saisie, puis affiche la boîte de confirmation après validation. |
| **Confirmation avec référence unique** | `<div id="offer-confirmation" class="alert alert-success">` | Affiche la référence générée (`GM-TRJ-...`) et des liens rapides vers le catalogue ou *Mes trajets*. |

#### B. Exigences JavaScript (Proposer un trajet)
- **`populateCitiesDatalist()` :** remplit l'autocomplétion `#cities-datalist` avec `CITIES` de `js/data.js`.
- **`validateForm()` :** contrôle tous les champs obligatoires, vérifie le format email (`isValidEmail`), impose `départ ≠ destination`, impose une **date/heure future** (`todayISO()`), vérifie que les places sont un entier entre `1` et `4`, et que le prix est compris entre `1` et `100` TND. En cas d'erreur, `setError(inputEl, errorId, message)` applique la classe `.input-error` et affiche le message.
- **`updateLivePreview()` :** actualise `#prev-driver`, `#prev-route`, `#prev-datetime`, `#prev-meeting`, `#prev-seats`, `#prev-price` et `#prev-co2`.
- **`buildDraftFromForm()` & `publishDraft()` :** construit l'objet trajet (en estimant automatiquement `distanceKm` via `estimateDistanceKm()` et en générant une référence via `generateReference("GM-TRJ")`), puis appelle `addRide()` (ou `updateRide()` en mode édition) dans `js/storage.js` pour l'enregistrer dans `LocalStorage`.
- **Modification ou retrait par son auteur simulé :** `renderUserOffers()` liste les trajets où `isUserOffer === true` dans `#user-offers-list` avec les boutons **Modifier** (`loadRideForEdit(rideId)`) et **Retirer l'offre** (`deleteRide(ride.id)` après `window.confirm`).

---

### Partie 4 — Page réserver un trajet (`reserver.html` & `js/book.js`)

#### A. Contenu & CSS de la page
| Exigence | Section HTML / ID | Explication |
| :--- | :--- | :--- |
| **Disposition deux colonnes sur ordinateur / une colonne sur mobile** | `<div class="two-col-layout">` (`.two-col-layout` passe à `1fr` sous `1024px` dans `css/styles.css`) | Colonne gauche : sélection/détails du trajet + formulaire passager. Colonne droite : `<aside class="sticky-summary">` avec le récapitulatif toujours visible. |
| **Consultation des détails & places restantes** | `#ride-selector` et `#selected-ride-details` | Permet d'arriver avec `?id=...` depuis la recherche ou de choisir un autre trajet directement dans la liste déroulante. |
| **Choix du nombre de places & formulaire passager** | `<form id="booking-form">` : `#seats-count`, `#last-name`, `#first-name`, `#passenger-email`, `#passenger-phone` | `#seats-count` ne propose que de `1` jusqu'au nombre réel de places restantes (`remainingSeats`). |
| **Récapitulatif en TND & confirmation sans paiement réel** | `#sum-route`, `#sum-datetime`, `#sum-meeting`, `#sum-qty`, `#sum-unit-price`, `#sum-co2`, `#sum-total-tnd` et `#booking-confirmation` | Affiche clairement l'encart *« Simulation sans paiement »* et confirme sans aucune transaction bancaire. |

#### B. Exigences JavaScript (Réserver un trajet)
- **`populateRideSelector(preselectedId)` & `renderSelectedRide()` :** charge les trajets futurs depuis `getRides()`, affiche les détails et désactive le bouton `#confirm-booking-btn` si `remainingSeats <= 0` (avec alerte dans `#booking-error-banner`).
- **`updateSummary()` :** calcule automatiquement `qty * unitPrice` en TND et le CO₂ évité (`estimateCo2SavedKg`).
- **`validateBooking()` :** vérifie la capacité disponible, la validité du nom/prénom, de l'email (`isValidEmail`), du téléphone tunisien (`isValidPhone`), et **empêche les réservations en doublon** grâce à `hasDuplicateReservation(selectedRide.id, emailVal)` dans `js/storage.js` (même email sur le même trajet non annulé).
- **Sauvegarde & mise à jour des places :** à la soumission, `addReservation(reservation)` (dans `js/storage.js`) génère et sauvegarde la réservation avec une référence unique `generateReference("GM-RES")` dans `LocalStorage` et **décrémente immédiatement `remainingSeats`** sur le trajet correspondant.

---

### Partie 5 — Page mes trajets et statistiques (`mes-trajets.html` & `js/my-trips.js`)

#### A. Contenu & CSS de la page
| Exigence | Section HTML / ID | Explication |
| :--- | :--- | :--- |
| **Deux listes : « Mes réservations » et « Mes trajets proposés »** | `#my-reservations-container` et `#my-offers-container` (filtrées par `#status-filter`) | Tableaux responsive (`.table-responsive`) avec dates, parcours, places, montants en TND et badges de statut fictifs (`Confirmée (simulé)`, `Terminée (simulé)`, `Annulée`, `Publié`, `Complet`). |
| **Annuler une réservation future ou retirer une offre publiée** | Boutons `.cancel-res-btn`, `.delete-res-btn`, `.withdraw-offer-btn` et lien **Modifier** (`proposer.html?edit=...`) | Toute suppression ou annulation demande d'abord confirmation via `window.confirm(...)`. |
| **Indicateurs : nombre de trajets, dépenses simulées, CO₂ évité** | `#stat-total-trips`, `#stat-trips-breakdown`, `#stat-spent-tnd`, `#stat-co2-kg`, `#stat-savings-tnd` | 4 cartes KPI mises à jour en temps réel après toute action. |
| **Graphiques simples en CSS ou SVG** | `#svg-co2-chart` (graphique **SVG** à 3 barres : *Trajets solo*, *Empreinte restante*, *CO₂ évité*) et `#css-activity-bars` (barres de progression **CSS**) | Dessinés dynamiquement sans bibliothèque graphique externe. |
| **Informations pratiques et conseils de sécurité** | Section `<section class="card" aria-labelledby="safety-heading">` | 6 conseils dédiés aux étudiants (lieux de rencontre sur le campus, vérification de la référence `GM-TRJ`/`GM-RES`, ponctualité, partage d'itinéraire, bagages, ceinture de sécurité). |

#### B. Exigences JavaScript (Mes trajets & statistiques)
- **Lecture, filtrage & suppression depuis `LocalStorage` :**
  - `computeEffectiveReservationStatus(res)` et `computeEffectiveOfferStatus(ride)` déterminent automatiquement si un trajet est *À venir*, *Terminé*, *Complet* ou *Annulé*.
  - `matchesFilter(statusText, filterValue)` filtre les deux listes selon `#status-filter` (`all`, `upcoming`, `completed`, `cancelled`).
  - L'annulation d'une réservation future appelle `cancelReservation(target.id)` dans `js/storage.js`, ce qui **restitue automatiquement les places** sur le trajet dans le catalogue !
  - Le retrait d'une offre appelle `deleteRide(offer.id)`.
- **Calcul automatique des totaux & hypothèses explicites du CO₂ :**
  - `calculateStats(reservations, offers)` additionne les trajets actifs/terminés, les dépenses en TND (`totalTnd`), les économies estimées vs trajet solo (`estimateSoloCostTnd` à `0.22 TND/km`) et le CO₂ évité (`estimateCo2SavedKg` à **`0.14 kg CO₂/km`** par place partagée — hypothèse affichée explicitement dans l'encart `.alert-info` de la page).
  - `renderStatsAndCharts(stats, reservations, offers)` et `refreshAll()` recalculent et réaffichent instantanément les KPIs, le graphique SVG, les barres CSS et les deux tableaux après chaque modification.

---

### Exigences techniques communes

| Exigence commune | Implémentation dans le projet |
| :--- | :--- |
| **Structure HTML sémantique & navigation cohérente** | Les 5 pages (`index.html`, `rechercher.html`, `proposer.html`, `reserver.html`, `mes-trajets.html`) partagent exactement le même en-tête `<header>`, `<nav id="main-nav">` et pied de page `#story-footer-mount`. |
| **Design responsive (ordinateur, tablette, mobile) & contrastes** | `@media (max-width: 1024px)`, `960px`, `820px`, `560px` dans `css/styles.css` ; états `:hover` et `:focus-visible` sur tous les éléments interactifs ; mode clair (`:root`) et mode sombre (`html[data-theme="dark"]`). |
| **Tableaux d'objets JS, événements & manipulation du DOM** | `INITIAL_RIDES` / `INITIAL_RESERVATIONS` dans `js/data.js`, écouteurs `DOMContentLoaded`, `click`, `input`, `change`, `submit`, `keydown` dans `js/*.js`. |
| **Validation côté client & messages clairs** | `validateForm()` (`offer.js`) et `validateBooking()` (`book.js`) avec affichage d'erreurs champ par champ (`.error-message`, `.input-error`) et bannières/toasts de confirmation (`showToast()` dans `common.js`). |
| **Sauvegarde locale `LocalStorage` & jeu de démo** | `js/storage.js` (`greenmobility_rides_v1`, `greenmobility_reservations_v1`) + `greenmobility_theme_v1` dans `js/common.js`. |
| **Aucune présentation trompeuse d'un service réel** | Pas de paiement bancaire, pas de géolocalisation GPS en temps réel, pas de connexion serveur : chaque récapitulatif et statistique précise qu'il s'agit d'une estimation ou simulation pédagogique locale. |
