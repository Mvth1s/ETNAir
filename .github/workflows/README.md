# CI/CD - GitHub Actions

Pipeline d'intégration et déploiement continu pour ETNAir.

> Le projet utilise **GitHub Actions** à la place de GitLab CI/CD, suite à la migration du dépôt vers GitHub.

## Architecture

```
GitHub push/PR
      │
      ▼
GitHub Actions
      │
      ├── job: test (ubuntu-latest / GitHub cloud)
      │       └── npm install + npm test
      │
      └── job: deploy (self-hosted runner sur K3s)
              └── kubectl apply -f k8s/
```

## Déclencheurs

| Événement | Jobs exécutés |
|---|---|
| Push sur `main` | `test` + `deploy` |
| Pull Request vers `main` | `test` uniquement |

## Runner self-hosted

Le runner est l'équivalent du GitLab Runner, déployé sur K3s via **Actions Runner Controller (ARC)**.

### Installation

```bash
# Prérequis : cert-manager
kubectl apply -f https://github.com/cert-manager/cert-manager/releases/latest/download/cert-manager.yaml
kubectl wait --for=condition=ready pod -l app.kubernetes.io/instance=cert-manager -n cert-manager --timeout=120s

# Installation ARC via Helm
helm repo add actions-runner-controller https://actions-runner-controller.github.io/actions-runner-controller
helm repo update
helm install actions-runner-controller actions-runner-controller/actions-runner-controller \
  --namespace actions-runner-system \
  --create-namespace \
  --set authSecret.create=true \
  --set authSecret.github_token="<PAT_GITHUB>"
```

### Déploiement du runner

```bash
kubectl apply -f k8s/github-runner.yaml
```

### Vérification

```bash
kubectl get runners -n actions-runner-system
kubectl get pods -n actions-runner-system
```

Le runner doit apparaître `Idle` dans **ETNAIR1/ETNAIR > Settings > Actions > Runners**.

## Fichiers

| Fichier | Description |
|---|---|
| `.github/workflows/ci.yml` | Définition de la pipeline |
| `k8s/github-runner.yaml` | Déploiement du runner ARC sur K3s |

## Secrets GitHub requis

À configurer dans **ETNAIR1/ETNAIR > Settings > Secrets and variables > Actions** :

| Secret | Description |
|---|---|
| `KUBECONFIG` | Contenu de `/etc/rancher/k3s/k3s.yaml` avec l'IP publique de la VM |

### Générer le KUBECONFIG

```bash
sudo cat /etc/rancher/k3s/k3s.yaml
# Remplacer 127.0.0.1 par 172.16.248.60
# Copier le contenu dans le secret GitHub KUBECONFIG
```

## Composants installés

| Composant | Namespace | Rôle |
|---|---|---|
| actions-runner-controller | actions-runner-system | Gestion des runners |
| cert-manager | cert-manager | Certificats TLS pour ARC |
| etnair-runner | actions-runner-system | Runner self-hosted ETNAir |
