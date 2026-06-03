# CI/CD — GitHub Actions

Pipeline d'intégration et déploiement continu pour ETNAir.

Documentation complète : [`docs/CICD.md`](../../docs/CICD.md)

## Architecture

```
push / pull_request (toutes branches)
        │
        ▼
   [test]   (ubuntu-latest)
     npm install + npm audit + npm test
        │
        ├─────────────────────────────┐
        ▼                             ▼
  [build-api]                 [build-frontend]     (main + dev seulement)
  docker build + push         docker build + push
        │                             │
        └──────────────┬──────────────┘
                       ▼
                  [deploy]     (self-hosted K3s, main seulement)
                  kubectl apply -f k8s/
```

## Déclencheurs

| Événement | Jobs exécutés |
|---|---|
| Push sur n'importe quelle branche | `test` |
| Push sur `dev` | `test` + `build-api` + `build-frontend` |
| Push sur `main` | `test` + `build-api` + `build-frontend` + `deploy` |
| Pull Request | `test` uniquement |

## Runner self-hosted

Le runner de déploiement est déployé sur le nœud K3s via **Actions Runner Controller (ARC)**.

### Installation

```bash
# Prérequis : cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/latest/download/cert-manager.yaml
kubectl wait --for=condition=ready pod -l app.kubernetes.io/instance=cert-manager \
  -n cert-manager --timeout=120s

# Installation ARC via Helm
helm repo add actions-runner-controller \
  https://actions-runner-controller.github.io/actions-runner-controller
helm repo update
helm install actions-runner-controller \
  actions-runner-controller/actions-runner-controller \
  --namespace actions-runner-system \
  --create-namespace \
  --set authSecret.create=true \
  --set authSecret.github_token="<PAT_GITHUB>"
```

### Vérification

```bash
kubectl get runners -n actions-runner-system
kubectl get pods -n actions-runner-system
```

Le runner doit apparaître `Idle` dans **Settings → Actions → Runners** du dépôt GitHub.

## Secrets GitHub Actions requis

À configurer dans **Settings → Secrets and variables → Actions** :

| Secret | Usage |
|---|---|
| `DOCKERHUB_USERNAME` | Login Docker Hub |
| `DOCKERHUB_TOKEN` | Token Docker Hub |
| `DATABASE_URL` | Tests + secret K8s `pg-credentials` |
| `JWT_SECRET` | Tests + secret K8s `pg-credentials` |
| `POSTGRES_USER` | Secret K8s `pg-credentials` |
| `POSTGRES_PASSWORD` | Secret K8s `pg-credentials` |
| `POSTGRES_DB` | Secret K8s `pg-credentials` |
| `MINIO_ROOT_USER` | Secret K8s `minio-credentials` |
| `MINIO_ROOT_PASSWORD` | Secret K8s `minio-credentials` |
| `MINIO_ACCESS_KEY` | Secret K8s `minio-credentials` |
| `MINIO_SECRET_KEY` | Secret K8s `minio-credentials` |
| `MINIO_ENDPOINT` | Secret K8s `minio-credentials` |
| `MINIO_BUCKET` | Secret K8s `minio-credentials` |
| `GF_SECURITY_ADMIN_PASSWORD` | Secret K8s `grafana-credentials` |
| `PGADMIN_DEFAULT_EMAIL` | Secret K8s `pgadmin-credentials` |
| `PGADMIN_DEFAULT_PASSWORD` | Secret K8s `pgadmin-credentials` |
| `VELERO_AWS_ACCESS_KEY_ID` | Credentials Velero (backup) |
| `VELERO_AWS_SECRET_ACCESS_KEY` | Credentials Velero (backup) |

## Fichier de workflow

| Fichier | Description |
|---|---|
| `.github/workflows/ci.yml` | Pipeline principal (test + build + deploy) |
