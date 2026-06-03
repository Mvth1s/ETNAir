# ETNAir

Plateforme de location courte durée (type Airbnb) développée en 4 semaines par une équipe pluridisciplinaire.

**Stack :** Node.js / Express · PostgreSQL · Prisma · Vue.js (Vite) · Docker Compose · Kubernetes (K3s) · GitHub Actions CI/CD · MinIO · Prometheus / Grafana / Loki · k6

---

## Prérequis

- [Docker](https://docs.docker.com/get-docker/) >= 20.10
- [Docker Compose](https://docs.docker.com/compose/install/) >= 2.0

## Démarrage rapide

```bash
# 1. Cloner le dépôt
git clone <url-du-repo> ETNAir
cd ETNAir

# 2. Créer le fichier d'environnement
cp .env.example .env
# Éditer .env et renseigner les variables (voir ci-dessous)

# 3. Lancer tous les services
docker compose up --build -d

# 4. Vérifier que l'API répond
curl http://localhost:3000
# {"message":"Hello, ETNAir!"}
```

## Variables d'environnement

Copier `.env.example` en `.env` et renseigner :

| Variable | Description |
|---|---|
| `POSTGRES_USER` | Utilisateur PostgreSQL |
| `POSTGRES_PASSWORD` | Mot de passe PostgreSQL |
| `POSTGRES_DB` | Nom de la base de données |
| `DATABASE_URL` | URL Prisma (`postgresql://user:pass@db:5432/nom_db`) |
| `JWT_SECRET` | Clé de signature JWT (min. 32 caractères) |
| `PGADMIN_DEFAULT_EMAIL` | Email de connexion pgAdmin |
| `PGADMIN_DEFAULT_PASSWORD` | Mot de passe pgAdmin |

## Services

| Service | URL | Description |
|---|---|---|
| API REST | http://localhost:3000 | API Node.js/Express |
| Swagger UI | http://localhost:3000/docs | Documentation interactive des routes |
| Frontend | http://localhost:8080 | Application Vue.js |
| pgAdmin | http://localhost:5050 | Interface web PostgreSQL |

Pour connecter pgAdmin à la base de données, créer un nouveau serveur avec :
- **Host** : `db`  ·  **Port** : `5432`
- **Username** / **Password** / **Database** : valeurs de `.env`

## Structure du projet

```
ETNAir/
├── api/                  # API Node.js/Express + Prisma
├── frontend/
│   ├── etnair-app/       # Application Vue.js principale
│   └── etnair-tester/    # Interface de debug API
├── k8s/                  # Manifestes Kubernetes
├── k6-tests/             # Tests de charge k6
├── ansible/              # Playbook d'installation infra
├── db/                   # Schéma SQL et documentation BDD
├── docs/                 # Documentation complète du projet
├── docker-compose.yml
└── .env.example
```

## Commandes utiles

```bash
# Logs en temps réel
docker compose logs -f

# Arrêter les conteneurs
docker compose down

# Arrêter et supprimer les volumes (reset complet)
docker compose down -v

# Peupler la base avec des données de test
docker compose exec api node seed.js
```

## Documentation

La documentation complète est dans [`docs/`](docs/) :

| Fichier | Contenu |
|---|---|
| [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) | Vue d'ensemble, schéma, ports |
| [`docs/SETUP.md`](docs/SETUP.md) | Installation et variables d'environnement détaillées |
| [`docs/API.md`](docs/API.md) | Référence complète des routes |
| [`docs/KUBERNETES.md`](docs/KUBERNETES.md) | Déploiement K3s, secrets, HPA |
| [`docs/CICD.md`](docs/CICD.md) | Pipeline GitHub Actions |
| [`docs/MONITORING.md`](docs/MONITORING.md) | Prometheus, Grafana, Loki, Alertmanager |
| [`docs/LOAD_TESTING.md`](docs/LOAD_TESTING.md) | Tests de charge k6 |
| [`docs/INFRASTRUCTURE.md`](docs/INFRASTRUCTURE.md) | Documentation infrastructure complète |

## Sous-projets

- [`api/README.md`](api/README.md) — API Node.js
- [`k8s/Readme.md`](k8s/Readme.md) — Kubernetes
- [`k6-tests/README.md`](k6-tests/README.md) — Tests de charge
- [`ansible/README.md`](ansible/README.md) — Playbook infra
- [`db/README.md`](db/README.md) — Base de données
- [`.github/workflows/README.md`](.github/workflows/README.md) — CI/CD
