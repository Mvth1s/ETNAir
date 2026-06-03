# Référence API — ETNAir

## Informations générales

| Paramètre | Valeur |
|---|---|
| Base URL (local) | `http://localhost:3000` |
| Base URL (prod, via Traefik) | `https://app.etnair.com/api` (strip-prefix `/api`) |
| Format | JSON (`Content-Type: application/json`) |
| Authentification | JWT Bearer Token (`Authorization: Bearer <token>`) |
| Documentation interactive | `GET /docs` (Swagger UI, OpenAPI 3.0) |
| Health check | `GET /` |

## Authentification

L'authentification utilise des JWT signés avec `JWT_SECRET`. Le token est retourné par `POST /auth/login` et doit être passé dans le header `Authorization: Bearer <token>` pour les routes protégées.

### Obtenir un token

```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@example.com","password":"password123"}'
```

---

## Routes Auth — `/auth`

| Méthode | Path | Auth JWT | Description |
|---|---|---|---|
| `POST` | `/auth/register` | Non | Créer un compte utilisateur |
| `POST` | `/auth/login` | Non | Se connecter et obtenir un JWT |

### POST /auth/register

Crée un nouvel utilisateur.

**Body requis :**
```json
{
  "email": "alice@example.com",
  "password": "password123",
  "firstName": "Alice",
  "lastName": "Martin",
  "phone": "+33612345678",
  "userType": "client"
}
```

- `userType` : `"admin"` ou `"client"`
- `password` : minimum 6 caractères

**Réponses :** `201 Created` | `400 Validation error` | `409 Email already in use`

### POST /auth/login

**Body requis :**
```json
{
  "email": "alice@example.com",
  "password": "password123"
}
```

**Réponse `200` :**
```json
{ "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." }
```

**Réponses :** `200 OK` | `400 Validation error` | `401 Invalid credentials`

---

## Routes Users — `/users`

| Méthode | Path | Auth JWT | Description |
|---|---|---|---|
| `GET` | `/users` | Non | Lister tous les utilisateurs |
| `GET` | `/users/:id` | Non | Récupérer un utilisateur par ID |
| `PUT` | `/users/:id` | Non | Mettre à jour un utilisateur |
| `DELETE` | `/users/:id` | Non | Supprimer un utilisateur |

### GET /users

Retourne la liste de tous les utilisateurs (sans le champ `password`).

### GET /users/:id

Paramètre `:id` : entier positif.

**Réponses :** `200 OK` | `400 Invalid ID` | `404 Not found`

### PUT /users/:id

**Body (tous les champs optionnels) :**
```json
{
  "firstName": "Alice",
  "lastName": "Martin",
  "email": "alice@example.com",
  "phone": "+33612345678",
  "avatarUrl": "https://example.com/avatar.jpg",
  "birthDate": "1990-05-15",
  "gender": "female",
  "country": "France"
}
```

- `gender` : `"male"`, `"female"` ou `"other"`

**Réponses :** `200 OK` | `400 Invalid ID` | `404 Not found`

### DELETE /users/:id

**Réponses :** `200 OK` | `400 Invalid ID` | `404 Not found`

---

## Routes Rooms — `/rooms`

| Méthode | Path | Auth JWT | Description |
|---|---|---|---|
| `GET` | `/rooms` | Non | Lister tous les logements |
| `GET` | `/rooms/:id` | Non | Récupérer un logement par ID |
| `POST` | `/rooms` | **Oui** | Créer un logement |
| `PUT` | `/rooms/:id` | Non | Mettre à jour un logement |
| `DELETE` | `/rooms/:id` | Non | Supprimer un logement |

### GET /rooms

Retourne la liste de tous les logements avec leurs champs principaux.

### GET /rooms/:id

**Réponses :** `200 OK` | `400 Invalid ID` | `404 Not found`

### POST /rooms *(JWT requis)*

**Body requis :**
```json
{
  "title": "Loft lumineux",
  "description": "Appartement proche du centre.",
  "price": 85.5,
  "numberOfRooms": 2,
  "latitude": 48.8566,
  "longitude": 2.3522,
  "address": "12 rue de Paris",
  "city": "Paris"
}
```

- `price` : nombre positif
- `latitude` : entre -90 et 90
- `longitude` : entre -180 et 180
- `description`, `numberOfRooms` : optionnels

**Réponses :** `201 Created` | `400 Validation error` | `401 Unauthorized`

### PUT /rooms/:id

**Body :** mêmes champs que `POST /rooms`, tous optionnels.

**Réponses :** `200 OK` | `400 Invalid ID` | `404 Not found`

### DELETE /rooms/:id

**Réponses :** `200 OK` | `400 Invalid ID` | `404 Not found`

---

## Routes Bookings — `/bookings`

| Méthode | Path | Auth JWT | Description |
|---|---|---|---|
| `GET` | `/bookings` | Non | Lister toutes les réservations |
| `GET` | `/bookings/:id` | Non | Récupérer une réservation par ID |
| `POST` | `/bookings` | **Oui** | Créer une réservation |
| `PUT` | `/bookings/:id` | **Oui** | Mettre à jour une réservation |
| `DELETE` | `/bookings/:id` | **Oui** | Supprimer une réservation |

### POST /bookings *(JWT requis)*

**Body requis :**
```json
{
  "roomId": 12,
  "startDate": "2026-06-01",
  "endDate": "2026-06-03"
}
```

- `startDate`, `endDate` : format ISO-8601
- `roomId` : entier positif

**Réponses :** `201 Created` | `400 Validation error` | `401 Unauthorized`

### PUT /bookings/:id *(JWT requis)*

Mêmes champs que `POST /bookings`.

**Réponses :** `200 OK` | `400 Invalid ID` | `404 Not found`

### DELETE /bookings/:id *(JWT requis)*

**Réponses :** `200 OK` | `400 Invalid ID` | `404 Not found`

---

## Routes Reviews — `/reviews`

| Méthode | Path | Auth JWT | Description |
|---|---|---|---|
| `GET` | `/reviews` | Non | Lister tous les avis |
| `GET` | `/reviews/:id` | Non | Récupérer un avis par ID |
| `POST` | `/reviews` | **Oui** | Créer un avis |
| `DELETE` | `/reviews/:id` | **Oui** | Supprimer un avis |

### POST /reviews *(JWT requis)*

**Body requis :**
```json
{
  "content": "Super logement",
  "rate": 5,
  "roomId": 12,
  "bookingId": 9
}
```

- `rate` : entier entre 1 et 5
- `bookingId` : optionnel

**Réponses :** `201 Created` | `400 Validation error` | `401 Unauthorized`

### DELETE /reviews/:id *(JWT requis)*

**Réponses :** `200 OK` | `400 Invalid ID` | `404 Not found`

---

## Routes Availabilities — `/availabilities`

| Méthode | Path | Auth JWT | Description |
|---|---|---|---|
| `GET` | `/availabilities` | Non | Lister toutes les disponibilités |
| `GET` | `/availabilities/:id` | Non | Récupérer une disponibilité par ID |
| `POST` | `/availabilities` | **Oui** | Créer une disponibilité |
| `PUT` | `/availabilities/:id` | **Oui** | Mettre à jour les dates (si aucune réservation ne chevauche) |
| `DELETE` | `/availabilities/:id` | **Oui** | Supprimer une disponibilité (si aucune réservation ne chevauche) |

### POST /availabilities *(JWT requis)*

**Body requis :**
```json
{
  "roomId": 12,
  "startDate": "2026-05-01",
  "endDate": "2026-05-10",
  "isAvailable": true
}
```

**Réponses :** `201 Created` | `400 Validation error` | `401 Unauthorized`

### PUT /availabilities/:id *(JWT requis)*

**Body requis :**
```json
{
  "startDate": "2026-05-01",
  "endDate": "2026-05-15"
}
```

Retourne `400` si une réservation existante chevauche la nouvelle plage de dates.

**Réponses :** `200 OK` | `400 Conflit ou validation error` | `401 Unauthorized` | `404 Not found`

### DELETE /availabilities/:id *(JWT requis)*

Retourne `400` si une réservation existante chevauche la disponibilité.

**Réponses :** `204 No Content` | `400 Conflit` | `401 Unauthorized` | `404 Not found`

---

## Routes Favorites — `/favorites`

Toutes les routes favorites nécessitent un JWT.

| Méthode | Path | Auth JWT | Description |
|---|---|---|---|
| `GET` | `/favorites` | **Oui** | Lister les favoris de l'utilisateur connecté |
| `POST` | `/favorites/:roomId` | **Oui** | Ajouter un logement aux favoris |
| `DELETE` | `/favorites/:roomId` | **Oui** | Retirer un logement des favoris |

### GET /favorites *(JWT requis)*

Retourne les favoris de l'utilisateur identifié par le token JWT.

**Réponse `200` :**
```json
[{ "id": 1, "roomId": 12, "userId": 3 }]
```

### POST /favorites/:roomId *(JWT requis)*

Paramètre `:roomId` : entier positif.

**Réponses :** `201 Created` | `400 Invalid room ID` | `401 Unauthorized`

### DELETE /favorites/:roomId *(JWT requis)*

**Réponses :** `200 OK` | `400 Invalid room ID` | `401 Unauthorized` | `404 Not found`

---

## Swagger / OpenAPI

La documentation interactive est disponible à :

```
GET /docs
```

Elle est générée automatiquement depuis les annotations `@openapi` présentes dans chaque fichier `api/src/routes/*.js` via `swagger-jsdoc`. La spec suit OpenAPI 3.0.

Pour accéder à Swagger en local : http://localhost:3000/docs

---

## Modèle de données (Prisma)

```
User ──┬── rooms (Rooms créées)
       ├── bookings
       ├── reviews
       └── favorites

Room ──┬── availabilities
       ├── bookings
       ├── reviews
       └── favorites

Booking ── reviews

Availability (dates disponibles/indisponibles par room)
Favorite (clé composite userId + roomId)
```

Types énumérés :
- `user_role` : `admin`, `client`
- `user_gender` : `male`, `female`, `other`
