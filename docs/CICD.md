# CI/CD — ETNAir

## Pipeline GitHub Actions

Fichier : `.github/workflows/ci.yml`

Le pipeline se déclenche à chaque `push` (toutes les branches) et à chaque `pull_request`.

## Structure des jobs

```
push / pull_request
        │
        ▼
     [test]           (ubuntu-latest, toutes branches)
        │
        ├──────────────────────────┐
        ▼                          ▼
  [build-api]              [build-frontend]     (ubuntu-latest, main + dev seulement)
        │                          │
        └──────────┬───────────────┘
                   ▼
              [deploy]     (self-hosted K3s, main seulement)
```

## Job `test` — ubuntu-latest

S'exécute sur **toutes les branches** à chaque push ou pull_request.

| Étape | Commande | Bloquant |
|---|---|---|
| Checkout | `actions/checkout@v4` | oui |
| Setup Node 18 | `actions/setup-node@v4` | oui |
| Install dependencies | `npm install` (dans `./api`) | oui |
| Security audit | `npm audit --audit-level=high` | non (`|| true`) |
| Run tests | `npm test` | non (`|| true`) |

> Les tests et l'audit sont non bloquants (`|| true`) pour permettre les pull requests sans suite de tests complète.

## Job `build-api` — ubuntu-latest

S'exécute uniquement sur les branches `main` et `dev`, après le job `test`.

| Étape | Détail |
|---|---|
| Checkout | `actions/checkout@v4` |
| Login Docker Hub | `docker/login-action@v3` avec `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN` |
| Build & Push | `docker/build-push-action@v5` — context `./api` |
| Tags produits | `mvth1s/etnair-api:<sha>` et `mvth1s/etnair-api:latest` |

## Job `build-frontend` — ubuntu-latest

S'exécute uniquement sur les branches `main` et `dev`, après le job `test`.

| Étape | Détail |
|---|---|
| Checkout | `actions/checkout@v4` |
| Check Dockerfile | Vérifie l'existence de `./frontend/etnair-app/Dockerfile` avant de continuer |
| Login Docker Hub | `docker/login-action@v3` |
| Build & Push | `docker/build-push-action@v5` — context `./frontend/etnair-app` |
| Tags produits | `mvth1s/etnair-frontend:<sha>` et `mvth1s/etnair-frontend:latest` |

## Job `deploy` — self-hosted (nœud K3s ETNA)

S'exécute uniquement sur la branche `main`, après les jobs `build-api` et `build-frontend`.

Le runner self-hosted est configuré sur le nœud K3s via ARC (Actions Runner Controller). Il utilise le kubeconfig `/etc/rancher/k3s/k3s.yaml`.

### Étapes du déploiement

1. **Création idempotente des secrets Kubernetes** (`--dry-run=client -o yaml | kubectl apply -f -`) :
   - `pg-credentials` (namespace `default`)
   - `minio-credentials` (namespace `storage`)
   - `grafana-credentials` (namespace `monitoring`)
   - `pgadmin-credentials` (namespace `default`)

2. **Génération du fichier de credentials Velero** dans `/tmp/velero-credentials`

3. **Déploiement K8s** : `kubectl apply -f k8s/` — applique récursivement tous les manifestes

> Après chaque déploiement, les pods existants doivent être redémarrés manuellement si l'image `latest` a changé : `kubectl rollout restart deployment/api deployment/frontend` (le tag `latest` avec `imagePullPolicy: IfNotPresent` ne force pas le re-pull automatique).

## Secrets GitHub Actions requis

Ces secrets doivent être configurés dans les **Settings → Secrets and variables → Actions** du dépôt GitHub.

| Secret | Job(s) utilisant | Usage |
|---|---|---|
| `DOCKERHUB_USERNAME` | `build-api`, `build-frontend` | Login Docker Hub |
| `DOCKERHUB_TOKEN` | `build-api`, `build-frontend` | Token Docker Hub |
| `DATABASE_URL` | `test`, `deploy` | Tests + secret K8s `pg-credentials` |
| `JWT_SECRET` | `test`, `deploy` | Tests + secret K8s `pg-credentials` |
| `POSTGRES_USER` | `deploy` | Secret K8s `pg-credentials` |
| `POSTGRES_PASSWORD` | `deploy` | Secret K8s `pg-credentials` |
| `POSTGRES_DB` | `deploy` | Secret K8s `pg-credentials` |
| `MINIO_ROOT_USER` | `deploy` | Secret K8s `minio-credentials` |
| `MINIO_ROOT_PASSWORD` | `deploy` | Secret K8s `minio-credentials` |
| `MINIO_ACCESS_KEY` | `deploy` | Secret K8s `minio-credentials` |
| `MINIO_SECRET_KEY` | `deploy` | Secret K8s `minio-credentials` |
| `MINIO_ENDPOINT` | `deploy` | Secret K8s `minio-credentials` |
| `MINIO_BUCKET` | `deploy` | Secret K8s `minio-credentials` |
| `GF_SECURITY_ADMIN_PASSWORD` | `deploy` | Secret K8s `grafana-credentials` |
| `PGADMIN_DEFAULT_EMAIL` | `deploy` | Secret K8s `pgadmin-credentials` |
| `PGADMIN_DEFAULT_PASSWORD` | `deploy` | Secret K8s `pgadmin-credentials` |
| `VELERO_AWS_ACCESS_KEY_ID` | `deploy` | Credentials fichier Velero |
| `VELERO_AWS_SECRET_ACCESS_KEY` | `deploy` | Credentials fichier Velero |

## Stratégie de branchement Git

```
feature/<nom>  ──► dev ──► main
                   │         │
                   │         └─► déploiement prod K3s (job deploy)
                   │
                   └─► build images Docker (jobs build-api / build-frontend)
```

| Branche | Images buildées | Déploiement K3s |
|---|---|---|
| `feature/*` | non | non |
| `dev` | oui (`:<sha>` + `:latest`) | non |
| `main` | oui (`:<sha>` + `:latest`) | **oui** |

Les pull requests passent par `test` uniquement. Le déploiement n'est déclenché que par un push (ou merge) sur `main`.
