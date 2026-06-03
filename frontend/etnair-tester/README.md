# ETNAir — Tester (interface de debug API)

Application Vue.js de debug permettant de tester chaque endpoint de l'API ETNAir manuellement. Elle n'est pas destinée aux utilisateurs finaux.

## Stack

- **Vue.js 3** · **Vite 8** · **Vue Router 4** · **Pinia** · **Axios**

## Prérequis

- Node.js >= 22
- API ETNAir accessible (voir [`api/README.md`](../../api/README.md))

## Installation et démarrage

```bash
cp .env.exemple .env
# Éditer .env : VITE_API_BASE_URL=http://localhost:3000

npm install
npm run dev
```

## Variable d'environnement

| Variable | Description | Exemple |
|---|---|---|
| `VITE_API_BASE_URL` | URL de base de l'API | `http://localhost:3000` |

## Vues disponibles

| Path | Vue | Description |
|---|---|---|
| `/auth` | AuthView | Login / register pour obtenir un token JWT |
| `/users` | UsersView | CRUD utilisateurs |
| `/rooms` | RoomsView | CRUD logements |
| `/bookings` | BookingsView | CRUD réservations |
| `/reviews` | ReviewsView | CRUD avis |
| `/availabilities` | AvailabilitiesView | CRUD disponibilités |

Chaque vue affiche les réponses JSON brutes de l'API via le composant `JsonViewer`.
