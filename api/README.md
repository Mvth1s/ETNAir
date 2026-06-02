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

### `postman/ETNAir_API.postman_collection.json`
Collection Postman contenant toutes les requêtes de l'API (endpoints, body, headers). À importer dans Postman pour tester l'API.

### `postman/ETNAir_Local.postman_environment.json`
Environnement Postman pour le développement local. Contient les variables d'environnement (ex: `base_url`, `token`).

---

### `Dockerfile`
Définit l'image Docker de l'API. Utilisé pour conteneuriser et déployer l'application.

---

### `seed.js`
Script de génération de données fictives avec [Faker](https://fakerjs.dev/). Peuple la base de données avec des users, rooms, availabilities, bookings et reviews pour faciliter le développement et les tests.
 
Les volumes générés par défaut : 10 owners, 20 tenants, 30 rooms, ~70 availabilities, 40 bookings, ~24 reviews.
 
> ⚠️ À n'utiliser qu'en développement — toutes les données existantes sont conservées mais des doublons peuvent apparaître.
 
Pour générer les fake data :
 
```bash
docker exec -it etnair-api node seed.js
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
