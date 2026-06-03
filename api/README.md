# API ETNAir

API REST construite avec Node.js 18 / Express. Elle expose les ressources de la plateforme ETNAir (logements, réservations, avis, disponibilités, favoris) et est documentée via Swagger.

**Stack :** Node.js 18 · Express 4 · Prisma 6 · PostgreSQL 15 · JWT (jsonwebtoken) · Swagger UI (`/docs`)

## Variables d'environnement requises

| Variable | Description |
|---|---|
| `DATABASE_URL` | URL Prisma (`postgresql://user:pass@host:5432/db`) |
| `DB_HOST` | Hôte PostgreSQL |
| `DB_USER` | Utilisateur PostgreSQL |
| `DB_PASSWORD` | Mot de passe PostgreSQL |
| `DB_NAME` | Nom de la base |
| `JWT_SECRET` | Clé de signature JWT |
| `PORT` | Port d'écoute (défaut : `3000`) |

Variables MinIO (optionnelles, pour le stockage d'images) :
`MINIO_ENDPOINT` · `MINIO_ACCESS_KEY` · `MINIO_SECRET_KEY` · `MINIO_BUCKET`

## Commandes

```bash
npm install            # installer les dépendances
npx prisma generate    # générer le client Prisma
node server.js         # démarrer l'API
node seed.js           # peupler la base avec des données de test
npm test               # lancer les tests
```

## Routes disponibles

Référence complète : [`docs/API.md`](../docs/API.md)

| Préfixe | Ressource |
|---|---|
| `POST /auth/register` · `POST /auth/login` | Authentification |
| `GET/PUT/DELETE /users/:id` | Utilisateurs |
| `GET/POST/PUT/DELETE /rooms/:id` | Logements |
| `GET/POST/PUT/DELETE /bookings/:id` | Réservations |
| `GET/POST/DELETE /reviews/:id` | Avis |
| `GET/POST/PUT/DELETE /availabilities/:id` | Disponibilités |
| `GET /favorites` · `POST/DELETE /favorites/:roomId` | Favoris |

Swagger UI interactif : `http://localhost:3000/docs`

---

# Organisation de l'API

## Structure des dossiers

```
api/
├── postman/
│   ├── ETNAir_API.postman_collection.json
│   └── ETNAir_Local.postman_environment.json
├── prisma/
│   └── schema.prisma
├── src/
│   ├── config/
│   │   └── prisma.js
│   ├── controllers/
│   ├── middlewares/
│   │   └── auth.middleware.js
│   └── routes/
├── .gitignore
├── Dockerfile
├── package.json
├── package-lock.json
├── prisma.config.ts
└── server.js
```

---

## Description des fichiers et dossiers

### `server.js`
Point d'entrée de l'application Express. Il initialise le serveur, enregistre les middlewares globaux et monte les routers de chaque ressource.

---

### `prisma/schema.prisma`
Schéma Prisma : définit les modèles, les relations et les types de la base de données. C'est la source de vérité côté API pour la structure de la DB.

### `prisma.config.ts`
Configuration avancée de Prisma (chemin du schema, options du client, etc.).

---

### `src/config/prisma.js`
Instancie et exporte le `PrismaClient` pour être réutilisé dans toute l'application. Évite d'instancier plusieurs clients en parallèle.

```javascript
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
module.exports = prisma;
```

---

### `src/controllers/`
Contient un fichier par ressource (ex: `user.controller.js`, `room.controller.js`).  
Chaque contrôleur gère la **logique métier** : récupération, création, modification et suppression des données via Prisma.

---

### `src/routes/`
Contient un fichier par ressource (ex: `user.routes.js`, `room.routes.js`).  
Chaque fichier définit les **endpoints Express** et les relie aux fonctions du contrôleur correspondant.

```javascript
router.get('/', userController.getAll);
router.post('/', userController.create);
router.put('/:id', userController.update);
router.delete('/:id', userController.delete);
```

---

### `src/middlewares/auth.middleware.js`
Middleware d'authentification. Il est exécuté avant les routes protégées pour vérifier le token JWT et autoriser ou non l'accès.

---

### `postman/ETNAir Local.postman_environment.json`
Environnement Postman pour le développement local. Contient les variables d'environnement (ex: `base_url`, `token`).

> La documentation interactive Swagger est disponible à `http://localhost:3000/docs` — elle remplace avantageusement une collection Postman pour explorer les routes.

---

### `Dockerfile`
Définit l'image Docker de l'API. Utilisé pour conteneuriser et déployer l'application.

---

### `seed.js`
Script de génération de données fictives avec [Faker](https://fakerjs.dev/) (locale française, graine fixe `12345`). Peuple la base de données pour faciliter le développement et les tests.

Volumes générés par défaut : 1 admin, 30 clients, 15 logements, 180 réservations (12/logement), 45 avis (3/logement), ~120 favoris.

> ⚠️ À n'utiliser qu'en développement — les données existantes sont conservées, des doublons peuvent apparaître.

```bash
# Via Docker Compose
docker compose exec api node seed.js

# En local (depuis api/)
DB_HOST=localhost DB_USER=<user> DB_PASSWORD=<pass> DB_NAME=<db> node seed.js
```

Tous les utilisateurs générés ont le mot de passe : `password123`.
 
---

## Flux d'une requête

```
Requête HTTP
    │
    ▼
server.js          ← monte les routes et les middlewares globaux
    │
    ▼
routes/            ← définit le endpoint et appelle le bon contrôleur
    │
    ▼
middlewares/       ← vérifie l'authentification (si route protégée)
    │
    ▼
controllers/       ← exécute la logique métier
    │
    ▼
config/prisma.js   ← interroge la base de données via Prisma
    │
    ▼
Réponse HTTP
```

---

## Ajouter une nouvelle ressource

1. Ajouter le modèle dans `prisma/schema.prisma` et régénérer le client (`npx prisma generate`)
2. Créer `src/controllers/nouvelleRessource.controller.js`
3. Créer `src/routes/nouvelleRessource.routes.js`
4. Enregistrer le router dans `server.js`
5. Ajouter les requêtes correspondantes dans la collection Postman
