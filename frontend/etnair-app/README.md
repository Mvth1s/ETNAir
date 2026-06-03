# ETNAir — Frontend

Application Vue.js 3 principale de la plateforme ETNAir.

## Stack

- **Vue.js 3** (`<script setup>` SFCs)
- **Vite 8** — bundler et serveur de développement
- **Vue Router 4** — navigation client-side avec guards d'authentification
- **Pinia** — gestion d'état (stores `auth` et `favorites`)
- **Axios** — client HTTP pour les appels à l'API

## Prérequis

- Node.js >= 22 (requis par Vite 8)
- npm >= 10

## Installation et démarrage

```bash
npm install
npm run dev       # serveur de développement sur http://localhost:5173
```

## Variables d'environnement

Créer un fichier `.env` à partir de `.env.example` :

| Variable | Description | Exemple |
|---|---|---|
| `VITE_API_BASE_URL` | URL de base de l'API | `http://localhost:3000` |

## Scripts disponibles

```bash
npm run dev          # serveur Vite (hot-reload)
npm run build        # build de production dans dist/
npm run preview      # prévisualiser le build
npm run test:unit    # tests unitaires (vitest)
npm run test:e2e     # tests end-to-end (Playwright)
npm run test         # unit + e2e
```

## Structure `src/`

```
src/
├── api/
│   └── client.js          # instance Axios configurée
├── components/
│   ├── Footer.vue
│   ├── NavBar.vue
│   ├── PriceRangeSlider.vue
│   ├── ReviewPopup.vue
│   └── RoomCard.vue
├── stores/
│   ├── auth.js            # authentification (token JWT, user)
│   └── favorites.js       # favoris de l'utilisateur
├── router/
│   └── index.js           # routes et guards
├── views/
│   ├── HomeView.vue        # /home
│   ├── ExploreView.vue     # /explore
│   ├── DetailsView.vue     # /details/:id
│   ├── AuthView.vue        # /auth (login + register)
│   ├── FavoritesView.vue   # /favorites (auth requise)
│   ├── AddRoomView.vue     # /add-room (auth requise)
│   ├── ReserveRoomView.vue # /reserve-room/:id (auth requise)
│   ├── ProfilView.vue      # /profil (auth requise)
│   └── MonEspaceView.vue   # /mon-espace (auth requise)
├── App.vue
├── main.js
└── style.css
```

## Routes

| Path | Vue | Auth requise |
|---|---|---|
| `/home` | HomeView | Non |
| `/explore` | ExploreView | Non |
| `/details/:id` | DetailsView | Non |
| `/auth` | AuthView | Non |
| `/favorites` | FavoritesView | Oui |
| `/add-room` | AddRoomView | Oui |
| `/reserve-room/:id` | ReserveRoomView | Oui |
| `/profil` | ProfilView | Oui |
| `/mon-espace` | MonEspaceView | Oui |

Les routes protégées redirigent vers `/auth?redirect=<url>` si l'utilisateur n'est pas connecté.

## Build Docker

Le `Dockerfile` utilise un build multi-stage :

```bash
# Build de l'image
docker build -t mvth1s/etnair-frontend:latest .

# Étapes :
# 1. node:22 — npm install + npm run build → dist/
# 2. nginx:alpine — sert dist/ sur le port 80
```

Le build est automatisé via le pipeline CI/CD (voir [`docs/CICD.md`](../../docs/CICD.md)).
