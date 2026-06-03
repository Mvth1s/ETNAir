# Guide de démarrage — ETNAir

## Prérequis

| Outil | Version minimale | Usage |
|---|---|---|
| Node.js | 18.x | Exécution de l'API et des scripts |
| npm | 9.x | Gestion des dépendances |
| Docker | 24.x | Build et exécution des conteneurs |
| Docker Compose | 2.x (`docker compose`) | Orchestration locale |
| kubectl | 1.28+ | Administration du cluster K3s |
| k3s | 1.28+ | Cluster Kubernetes léger (prod) |
| helm | 3.x | Déploiement de MinIO |
| k6 | 2.0.0 | Tests de charge (optionnel) |

## Clone et démarrage rapide (Docker Compose)

```bash
# 1. Cloner le dépôt
git clone <url-du-repo> ETNAir
cd ETNAir

# 2. Créer et remplir le fichier d'environnement
cp .env.example .env
# Éditer .env avec les valeurs souhaitées (voir section Variables d'environnement)

# 3. Démarrer l'ensemble des services
docker compose up -d

# 4. Vérifier que les conteneurs sont démarrés
docker compose ps
```

### Services démarrés par Docker Compose

| Service | URL locale |
|---|---|
| API REST | http://localhost:3000 |
| Frontend Vue.js | http://localhost:8080 |
| pgAdmin | http://localhost:5050 |
| PostgreSQL | `localhost:5432` (interne réseau bridge) |

> L'API est montée en volume (`./api:/app`) pour le hot-reload. Les `node_modules` sont isolés dans un volume nommé `api_node_modules` pour éviter les conflits hôte/conteneur.

## Variables d'environnement

Le fichier `.env.example` à la racine du dépôt liste les variables requises. Copier ce fichier en `.env` et renseigner chaque valeur avant le démarrage.

### Variables requises

| Variable | Usage | Exemple |
|---|---|---|
| `POSTGRES_USER` | Utilisateur PostgreSQL | `etnair_user` |
| `POSTGRES_PASSWORD` | Mot de passe PostgreSQL | *(secret)* |
| `POSTGRES_DB` | Nom de la base de données | `etnair_db` |
| `DATABASE_URL` | URL complète Prisma | `postgresql://user:pass@db:5432/etnair_db` |
| `JWT_SECRET` | Clé de signature des tokens JWT | *(secret, min. 32 chars)* |
| `PGADMIN_DEFAULT_EMAIL` | Email de connexion pgAdmin | `admin@etnair.com` |
| `PGADMIN_DEFAULT_PASSWORD` | Mot de passe pgAdmin | *(secret)* |

### Variables utilisées uniquement en production (K8s)

| Variable | Usage |
|---|---|
| `MINIO_ENDPOINT` | URL de l'API S3 MinIO |
| `MINIO_ACCESS_KEY` | Clé d'accès MinIO |
| `MINIO_SECRET_KEY` | Clé secrète MinIO |
| `MINIO_BUCKET` | Nom du bucket pour les images |
| `MINIO_ROOT_USER` | Utilisateur root MinIO (Helm) |
| `MINIO_ROOT_PASSWORD` | Mot de passe root MinIO (Helm) |
| `GF_SECURITY_ADMIN_PASSWORD` | Mot de passe admin Grafana |
| `VELERO_AWS_ACCESS_KEY_ID` | Clé AWS Velero (backup) |
| `VELERO_AWS_SECRET_ACCESS_KEY` | Clé secrète AWS Velero (backup) |
| `DOCKERHUB_USERNAME` | Identifiant Docker Hub (CI) |
| `DOCKERHUB_TOKEN` | Token Docker Hub (CI) |

## Seed de la base de données

Le script `api/seed.js` peuple la base avec des données de test réalistes (utilise `@faker-js/faker` avec la locale française, graine fixe `12345` pour la reproductibilité).

### Données générées

| Entité | Quantité |
|---|---|
| Admins | 1 |
| Clients | 30 |
| Logements (rooms) | 15 |
| Réservations (bookings) | 180 (12 par logement) |
| Avis (reviews) | 45 (3 par logement) |
| Favoris | ~120 (4 par client) |

### Lancer le seed

```bash
# Depuis la racine du projet, avec Docker Compose démarré
docker compose exec api node seed.js

# Ou directement depuis le dossier api (avec les variables d'environnement définies)
cd api
DB_HOST=localhost DB_USER=etnair_user DB_PASSWORD=<password> DB_NAME=etnair_db node seed.js
```

> Le seed se connecte directement via le driver `pg` (pas via Prisma). Tous les mots de passe utilisateurs sont `password123` (bcrypt, 10 rounds).

## Démarrage de l'API seule (développement)

```bash
cd api
npm install
npx prisma generate   # génère le client Prisma
node server.js        # ou : npm start
```

## Les deux applications frontend

Le dossier `frontend/` contient deux applications Vue.js distinctes :

| Dossier | Rôle | Port dev |
|---|---|---|
| `frontend/etnair-app` | Application principale — interface utilisateur complète (home, explore, réservations, profil…) | `5173` |
| `frontend/etnair-tester` | Interface de debug — permet de tester chaque endpoint de l'API manuellement via un formulaire | `5174` (ou suivant) |

> `etnair-tester` n'est pas destiné aux utilisateurs finaux. Il expose des vues pour chaque ressource (Users, Rooms, Bookings, Reviews, Availabilities) et affiche les réponses JSON brutes. Utile pour tester l'API sans Postman.

## Démarrage du frontend principal (développement)

```bash
cd frontend/etnair-app
npm install
npm run dev           # serveur Vite sur http://localhost:5173
```

## Démarrage du frontend de debug (etnair-tester)

```bash
cd frontend/etnair-tester
cp .env.exemple .env
# Éditer .env : VITE_API_BASE_URL=http://localhost:3000
npm install
npm run dev
```

Variable d'environnement requise :

| Variable | Description | Exemple |
|---|---|---|
| `VITE_API_BASE_URL` | URL de base de l'API | `http://localhost:3000` |

## Tests

```bash
# Tests unitaires (API)
cd api && npm test

# Tests E2E (frontend, Playwright)
cd frontend/etnair-app && npx playwright test
```
