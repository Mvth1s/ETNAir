# Kubernetes — ETNAir

## Namespaces utilisés

| Namespace | Contenu |
|---|---|
| `default` | API, Frontend, PostgreSQL, CronJob backup, secrets applicatifs |
| `monitoring` | Prometheus, Grafana, Loki, Promtail, Alertmanager, kube-state-metrics |
| `storage` | MinIO (déployé via Helm, hors `kubectl apply`) |

## Inventaire des manifestes (`k8s/`)

### Applicatifs (namespace `default`)

| Fichier | Ressource(s) | Description |
|---|---|---|
| `api-deployment.yaml` | `Deployment/api` | Déploie l'API Node.js (image `mvth1s/etnair-api:latest`, 2 réplicas) |
| `api-service.yaml` | `Service/api-service` | Expose l'API en NodePort `:80 → :3000` (nodePort `30080`) |
| `api-hpa.yaml` | `HorizontalPodAutoscaler/api-hpa` | Autoscaling CPU+mémoire (1–5 réplicas) |
| `api-hpa-custom.yaml` | `HorizontalPodAutoscaler/api-hpa-custom` | Autoscaling sur métrique Traefik (2–5 réplicas) — requiert adaptateur custom |
| `frontend/frontend-deployment.yaml` | `Deployment/frontend` | Déploie le frontend Nginx (image `mvth1s/etnair-frontend:latest`, 2 réplicas) |
| `frontend/frontend-service.yaml` | `Service/frontend-service` | Expose le frontend en ClusterIP `:80` |
| `frontend/frontend-hpa.yaml` | `HorizontalPodAutoscaler/frontend-hpa` | Autoscaling CPU+mémoire (2–6 réplicas) |
| `postgresql-deployment.yaml` | `PVC/postgresql-data-pvc`, `Deployment/postgresql`, `Service/postgresql` | Base de données (1 réplica, PVC 5 Gi) |
| `postgresql-service.yaml` | — | Inclus dans `postgresql-deployment.yaml` |
| `postgres-backup-cronjob.yaml` | `PVC/backup-pvc`, `CronJob/postgres-backup` | Backup pg_dump nightly (PVC 1 Gi) |
| `minio-secret.yaml` | `Secret/minio-secret` | Template de secret MinIO (à ne pas appliquer tel quel — valeurs en clair) |
| `ingress.yaml` | `Middleware` ×4, `IngressRoute` ×3 | Traefik : middlewares + routage HTTP/HTTPS |
| `tls-cert-manager.yaml` | `ClusterIssuer` ×2, `Certificate` ×2 | TLS Let's Encrypt (non activé — voir INFRASTRUCTURE.md §8) |

### Monitoring (namespace `monitoring`)

| Fichier | Ressource(s) |
|---|---|
| `monitoring/prometheus-deployment.yaml` | Namespace, RBAC, ConfigMap, Deployment, Service |
| `monitoring/prometheus-rules.yaml` | ConfigMap des règles d'alerte |
| `monitoring/grafana-deployment.yaml` | PVC, Deployment, Service |
| `monitoring/grafana-provisioning.yaml` | ConfigMaps datasources + dashboards |
| `monitoring/loki-deployment.yaml` | Deployment, Service Loki |
| `monitoring/promtail-deployment.yaml` | DaemonSet Promtail |
| `monitoring/alertmanager-deployment.yaml` | Deployment, Service Alertmanager |
| `monitoring/kube-state-metrics.yaml` | Deployment, Service kube-state-metrics |

## Secrets requis

Les secrets doivent être créés **avant** `kubectl apply -f k8s/`. En production, le job CI/CD les crée automatiquement (voir `docs/CICD.md`).

### Secret `pg-credentials` (namespace `default`)

| Clé | Description |
|---|---|
| `POSTGRES_USER` | Utilisateur PostgreSQL |
| `POSTGRES_PASSWORD` | Mot de passe PostgreSQL |
| `POSTGRES_DB` | Nom de la base |
| `DATABASE_URL` | URL Prisma complète |
| `JWT_SECRET` | Clé de signature JWT |
| `DB_USER` | Alias de `POSTGRES_USER` (legacy) |
| `DB_PASSWORD` | Alias de `POSTGRES_PASSWORD` (legacy) |
| `DB_NAME` | Alias de `POSTGRES_DB` (legacy) |

```bash
kubectl create secret generic pg-credentials \
  --from-literal=POSTGRES_USER=<valeur> \
  --from-literal=POSTGRES_PASSWORD=<valeur> \
  --from-literal=POSTGRES_DB=<valeur> \
  --from-literal=DATABASE_URL=<valeur> \
  --from-literal=JWT_SECRET=<valeur> \
  --from-literal=DB_USER=<valeur> \
  --from-literal=DB_PASSWORD=<valeur> \
  --from-literal=DB_NAME=<valeur>
```

### Secret `minio-credentials` (namespace `storage`)

| Clé | Description |
|---|---|
| `rootUser` | Utilisateur root MinIO |
| `rootPassword` | Mot de passe root MinIO |
| `accessKey` | Clé d'accès S3 |
| `secretKey` | Clé secrète S3 |

### Secret `grafana-credentials` (namespace `monitoring`)

| Clé | Description |
|---|---|
| `admin-user` | Identifiant admin Grafana |
| `admin-password` | Mot de passe admin Grafana (`GF_SECURITY_ADMIN_PASSWORD`) |

### Secret `pgadmin-credentials` (namespace `default`)

| Clé | Description |
|---|---|
| `PGADMIN_DEFAULT_EMAIL` | Email de connexion pgAdmin |
| `PGADMIN_DEFAULT_PASSWORD` | Mot de passe pgAdmin |

## Déploiement — ordre des `kubectl apply`

```bash
# 1. Créer les namespaces et secrets (si déploiement manuel)
kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -
kubectl create namespace storage    --dry-run=client -o yaml | kubectl apply -f -
# Créer les secrets pg-credentials, minio-credentials, grafana-credentials, pgadmin-credentials

# 2. Déployer MinIO via Helm (une seule fois)
helm repo add minio https://charts.min.io/
helm install minio minio/minio \
  --namespace storage \
  --create-namespace \
  --set existingSecret=minio-credentials

# 3. Appliquer tous les manifestes K8s
kubectl apply -f k8s/

# 4. Vérifier l'état du déploiement
kubectl get pods -A
kubectl get svc -A
kubectl get hpa
```

> `kubectl apply -f k8s/` applique récursivement tous les sous-dossiers (`k8s/frontend/`, `k8s/monitoring/`).

## HPA (Horizontal Pod Autoscaler)

### `api-hpa` — ressources CPU + mémoire (actif par défaut)

```yaml
Cible       : Deployment/api
minReplicas : 1
maxReplicas : 5
CPU         : averageUtilization 50 %
Mémoire     : averageUtilization 70 %
```

### `api-hpa-custom` — métrique Traefik (alternatif, nécessite adaptateur custom)

```yaml
Cible       : Deployment/api
minReplicas : 2
maxReplicas : 5
Métrique    : traefik_entrypoint_requests — averageValue 100 req/pod

scaleDown : stabilizationWindow 300 s — max 1 pod/60 s
scaleUp   : stabilizationWindow  60 s — max 1 pod/30 s
```

> `api-hpa` et `api-hpa-custom` ciblent le même Deployment. **Un seul doit être actif à la fois.** Supprimer l'un avant d'activer l'autre : `kubectl delete hpa api-hpa-custom`.

### `frontend-hpa`

```yaml
Cible       : Deployment/frontend
minReplicas : 2
maxReplicas : 6
CPU         : averageUtilization 60 %
Mémoire     : averageUtilization 70 %

scaleDown : stabilizationWindow 300 s — max 1 pod/60 s
scaleUp   : stabilizationWindow  60 s — max 2 pods/60 s
```

## CronJob backup PostgreSQL

Le CronJob `postgres-backup` (namespace `default`) exécute un `pg_dump` chaque nuit.

| Paramètre | Valeur |
|---|---|
| Schedule | `0 2 * * *` (02h00 UTC) |
| Image | `postgres:15` |
| Commande | `pg_dump -h postgresql -U etnair_user -d etnair_db > /backup/dump-YYYYMMDD.sql` |
| `restartPolicy` | `OnFailure` |
| Volume | PVC `backup-pvc` — 1 Gi, montée sur `/backup` |
| Mot de passe | Injecté via secret `pg-credentials` → `PGPASSWORD` |

> Aucune rotation automatique des dumps n'est configurée. Surveiller la saturation du PVC de 1 Gi.

## Ingress / exposition des services

Traefik (intégré K3s) gère le routage via des ressources CRD `traefik.io/v1alpha1`.

| IngressRoute | Entrypoint | Règle | Service cible |
|---|---|---|---|
| `etnair-http` | `web` (80) | `Host(app.etnair.com)` | redirect HTTPS |
| `etnair-https` | `websecure` (443) | `Host(app.etnair.com) && PathPrefix(/api)` | `api-service:80` |
| `etnair-https` | `websecure` (443) | `Host(app.etnair.com)` | `frontend-service:80` |
| `grafana-https` | `websecure` (443) | `Host(grafana.etnair.com)` | `grafana:3000` |

**Middlewares actifs :**

| Nom | Type | Effet |
|---|---|---|
| `redirect-https` | redirectScheme | HTTP → HTTPS permanent |
| `api-strip-prefix` | stripPrefix | `/api/users` → `/users` |
| `security-headers` | headers | XSS, nosniff, frameDeny, HSTS 1 an |
| `rate-limit` | rateLimit | 100 req/s moyenne, burst 50 |

> **Note :** TLS non activé dans l'environnement ETNA (pas de DNS public). Voir `docs/INFRASTRUCTURE.md §8`.
