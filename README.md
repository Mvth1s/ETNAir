# ETNAir — Environnement Docker Compose

Environnement de développement conteneurisé pour l'API ETNAir et sa base de données PostgreSQL.

## Architecture

```
/etnair
├── /api             # Code Node.js Express
│   ├── server.js
│   ├── package.json
│   └── Dockerfile
├── /db
│   ├── /init        # Scripts SQL exécutés au premier démarrage
│   │   └── 01_init.sql
│   └── /db_data     # Données PostgreSQL persistées (ignoré par git)
├── .gitignore
├── README.md
└── docker-compose.yml
```

## Prérequis

- [Docker](https://docs.docker.com/get-docker/) >= 20.10
- [Docker Compose](https://docs.docker.com/compose/install/) >= 2.0

## Démarrage rapide

### 1. Cloner le dépôt

```bash
git clone https://rendu-git.etna-alternance.net/module-10351/activity-55457/group-1076294.git etnair
cd etnair
```

### 2. Lancer l'environnement

```bash
docker compose up --build -d
```

### 3. Vérifier que l'API répond

```bash
curl http://localhost:3000
# {"message":"Hello, ETNAir!"}
```

## Services

| Service  | URL                    | Description              |
|----------|------------------------|--------------------------|
| API      | http://localhost:3000  | API Node.js Express      |
| pgAdmin  | http://localhost:5050  | Interface web PostgreSQL |

### Connexion pgAdmin

- **Email** : `admin@etnair.com`
- **Mot de passe** : `admin`

Pour connecter pgAdmin à la base de données, créer un nouveau serveur avec :

- **Host** : `db`
- **Port** : `5432`
- **Username** : `etnair_user`
- **Password** : `etnair_pass`
- **Database** : `etnair_db`

## Commandes utiles

```bash
# Voir les logs
docker compose logs -f

# Arrêter les conteneurs
docker compose down

# Arrêter et supprimer les données
docker compose down -v
```

## Réseau

Tous les conteneurs communiquent via le réseau `etnair-network` (bridge). Seuls les ports `3000` (API) et `5050` (pgAdmin) sont exposés sur l'hôte.
