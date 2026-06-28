# ThermoGuessr — Product Requirements Document

## Vision

Jeu web inspiré de GeoGuessr où le joueur doit deviner la température à partir d'une image Street View et de la date de prise de vue. L'enjeu : lire les indices visuels (végétation, vêtements, enneigement, architecture) pour estimer le climat d'un lieu inconnu.

---

## Mécanique de jeu

### Déroulement d'une partie (solo)

1. Le joueur arrive sur une panorama Street View aléatoire (monde entier)
2. La **date de prise de vue** est affichée (ex : "Mars 2022") — mais **pas la localisation**
3. Le joueur navigue librement dans le panorama (rotation, zoom)
4. Il soumet sa **température estimée** via un slider (plage : -40°C → +50°C)
5. Le résultat s'affiche :
   - La température réelle à cet endroit ce mois-là
   - La localisation révélée sur une mini-carte
   - Le score de la manche
6. Une partie = **5 manches** enchaînées
7. Score total affiché en fin de partie avec possibilité de rejouer ou partager

### Système de score

```
Score par manche = max(0, 1000 - |écart_en_degrés| × 50)

Exemples :
  Écart 0°C  → 1000 pts (parfait)
  Écart 5°C  → 750 pts
  Écart 10°C → 500 pts
  Écart 20°C → 0 pts
```

Score bonus possible : +100 pts si réponse en moins de 15 secondes (phase 2)

---

## Stack technique

### Frontend
- **Framework** : Next.js 14 (App Router) + TypeScript
- **Styling** : Tailwind CSS + shadcn/ui pour les composants
- **State** : Zustand (état de partie léger, côté client)

### APIs externes
| Service | Usage | Coût |
|---|---|---|
| Google Maps JavaScript API | Street View panorama + métadonnées (date de capture) | Gratuit jusqu'à $200/mois crédit |
| Open-Meteo Historical API | Température historique pour lat/lng + date | Gratuit, sans clé |
| Supabase | Scores, leaderboard, multijoueur (phase 2) | Free tier |

### Hosting
- **Vercel** — free tier (Next.js natif, Edge Functions pour le proxy API)

---

## Architecture

```
┌─────────────────────────────────────────┐
│              Next.js App                │
│                                         │
│  /           → Page d'accueil           │
│  /play       → Partie solo              │
│  /results    → Résultats de partie      │
│  /leaderboard→ Classement global        │
│                                         │
│  /api/location  → Génère une location   │
│                   valide avec Street View│
│  /api/weather   → Proxy Open-Meteo      │
└─────────────────────────────────────────┘
```

### Génération de localisation aléatoire

```
1. Générer lat/lng aléatoire (dans les zones terrestres peuplées)
2. Appeler Street View Data API pour vérifier la couverture
3. Récupérer les métadonnées du panorama (date, pano_id)
4. Stocker temporairement en session (pas en DB pour la phase 1)
```

Les coordonnées sont filtrées sur des bounding boxes de zones habitées pour éviter les océans/déserts sans couverture.

### Récupération de la température historique

```typescript
// Open-Meteo — aucune clé nécessaire
GET https://archive-api.open-meteo.com/v1/archive
  ?latitude={lat}
  &longitude={lng}
  &start_date={YYYY-MM-01}
  &end_date={YYYY-MM-28}
  &daily=temperature_2m_mean
  &timezone=auto

→ Moyenne des températures journalières du mois = température de référence
```

---

## Fonctionnalités — Phase 1 (MVP Solo)

### P0 — Core gameplay
- [ ] Affichage d'un panorama Street View interactif (rotation libre)
- [ ] Extraction automatique de la date de capture depuis les métadonnées Google Maps
- [ ] Slider de température (-40°C → +50°C) avec affichage en temps réel
- [ ] Bouton "Valider ma réponse"
- [ ] Calcul et affichage du score après chaque manche
- [ ] Révélation de la localisation sur mini-carte après réponse
- [ ] Affichage de la température réelle vs estimée avec explication (saison, région)
- [ ] Enchaînement de 5 manches par partie
- [ ] Écran de fin de partie avec score total

### P1 — UX & polish
- [ ] Page d'accueil avec règles du jeu
- [ ] Indicateur de progression (Manche 1/5)
- [ ] Animation lors de la révélation du résultat
- [ ] Responsive mobile (Street View fonctionne sur mobile)
- [ ] Mode Celsius / Fahrenheit
- [ ] Partage du score (image générée ou lien)

### P2 — Scores & progression
- [ ] Sauvegarde locale des scores (localStorage)
- [ ] Leaderboard global (Supabase, pseudo uniquement)
- [ ] Statistiques personnelles (moyenne d'écart, meilleur score)

---

## Fonctionnalités — Phase 2 (Multijoueur)

### Modèle multijoueur envisagé
Pas de serveur dédié nécessaire : **Supabase Realtime** gère la synchronisation via WebSockets managés.

```
Joueur A crée une room → reçoit un code (ex: "XKCD")
Joueur B entre le code → rejoint la room
Les deux voient le MÊME panorama en simultané
Chacun soumet sa température indépendamment
Les scores sont comparés en temps réel après chaque manche
```

### Fonctionnalités multijoueur
- [ ] Création/rejoindre une room par code (2-8 joueurs)
- [ ] Synchronisation du panorama et de la date entre tous les joueurs
- [ ] Timer commun (ex: 60 secondes par manche)
- [ ] Classement en temps réel pendant la partie
- [ ] Résultats collectifs en fin de partie

### Infrastructure multijoueur (Supabase)
```sql
-- Tables nécessaires
rooms (id, code, status, current_round, panorama_data, created_at)
players (id, room_id, pseudo, score_total)
answers (id, room_id, player_id, round, guess_temp, real_temp, score)
```

Supabase free tier : 500 MB DB + 2 GB bandwidth → suffisant pour un MVP multijoueur

---

## Contraintes techniques notables

### Street View
- La date de capture est disponible dans `StreetViewPanoramaData.imageDate` (format `YYYY-MM`)
- Certains panoramas n'ont pas de date → les filtrer lors de la génération
- La couverture Street View est inégale (Asie centrale, Afrique subsaharienne = peu de coverage) → biaiser vers les zones couvertes si besoin

### Open-Meteo
- Les données historiques remontent à 1940
- Résolution spatiale : ~1-11 km selon les modèles
- Latence API : < 500ms en général → pas besoin de cache agressif pour la phase 1

### Google Maps API
- Quota gratuit ($200/mois) = environ 28 000 chargements de panorama/mois
- Ajouter un rate limiter côté serveur pour la phase de test

---

## Pages & composants

```
app/
├── page.tsx                  # Landing page
├── play/
│   └── page.tsx              # Jeu solo (5 manches)
├── results/
│   └── page.tsx              # Fin de partie
├── leaderboard/
│   └── page.tsx              # Classement (phase 2)
└── room/
    └── [code]/page.tsx       # Multijoueur (phase 2)

components/
├── StreetViewPanel.tsx       # Panorama Google Maps
├── TemperatureSlider.tsx     # Slider de devinette
├── ResultReveal.tsx          # Animation révélation
├── MiniMap.tsx               # Carte de localisation post-réponse
├── ScoreBoard.tsx            # Score en cours
└── GameSummary.tsx           # Résumé de fin de partie

lib/
├── locations.ts              # Génération de locations valides
├── weather.ts                # Client Open-Meteo
└── scoring.ts                # Calcul du score
```

---

## Environnement & variables

```bash
# .env.local
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=...   # Google Maps (Street View)
NEXT_PUBLIC_SUPABASE_URL=...          # Phase 2 uniquement
NEXT_PUBLIC_SUPABASE_ANON_KEY=...     # Phase 2 uniquement
```

---

## Ordre de développement suggéré

### Sprint 1 — Core engine (2-3 jours)
1. Projet Next.js + config Tailwind/shadcn
2. Intégration Google Maps Street View (affichage panorama)
3. Route `/api/location` — génération de location valide avec métadonnées
4. Route `/api/weather` — proxy Open-Meteo historique
5. Slider température + logique de score

### Sprint 2 — Gameplay complet (2 jours)
6. Enchaînement 5 manches avec état Zustand
7. Écran de révélation avec mini-carte
8. Page résultats + partage

### Sprint 3 — Polish (1-2 jours)
9. Landing page + règles
10. Responsive mobile
11. Leaderboard local (localStorage)

### Sprint 4 — Multijoueur (3-5 jours)
12. Setup Supabase + schema
13. Rooms + synchronisation Realtime
14. Timer commun + classement live

---

## Risques & mitigations

| Risque | Mitigation |
|---|---|
| Quota Google Maps dépassé | Cache des panoramas en session + limiter à 1 requête/partie |
| Location sans Street View | Validation systématique via Street View Data API avant affichage |
| Open-Meteo indisponible | Fallback sur WorldWeatherOnline (API gratuite limitée) |
| Date manquante sur panorama | Filtrer lors de la génération, forcer imageDate présent |
| Coût Google Maps en prod | Ajouter une restriction de domaine + monitoring des quotas |
