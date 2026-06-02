# Infrastructure ETNAir — Documentation technique

## Table des matières

1. [Choix techniques](#1-choix-techniques)
2. [Architecture des services](#2-architecture-des-services)
3. [Déploiement](#3-déploiement)
4. [Reverse proxy — Traefik Ingress](#4-reverse-proxy--traefik-ingress)
5. [Autoscaling (HPA)](#5-autoscaling-hpa)
6. [Monitoring](#6-monitoring)
7. [Backup automatique](#7-backup-automatique)
8. [Limitations connues](#8-limitations-connues)

---

## 1. Choix techniques

| Composant | Technologie | Raison du choix |
|---|---|---|
| Orchestration prod | **K3s** (Kubernetes léger) | Faible empreinte mémoire, installation mono-nœud simple, compatible avec toutes les ressources Kubernetes standard |
| Dev local | **Docker Compose** | Démarrage rapide sans cluster, hot-reload de l'API via volume monté |
| CI/CD | **GitHub Actions** | Intégré au dépôt, runner self-hosted pour le déploiement sur le nœud K3s ETNA |
| Registry d'images | **Docker Hub** (`mvth1s/`) | Accessible depuis le runner ETNA sans configuration réseau supplémentaire |
| Stockage objets | **MinIO** (namespace `storage`) | Compatible S3, auto-hébergé, utilisé pour les images des annonces |
| Reverse proxy | **Traefik** (IngressRoute CRD) | Intégré nativement à K3s, supporte le strip-prefix et le rate-limiting sans plugin externe |
| TLS (prévu) | **cert-manager** + Let's Encrypt | Rotation automatique des certificats via challenge HTTP-01 — non activé (voir §8) |

---

## 2. Architecture des services

### Vue d'ensemble

```
Internet / Navigateur
        │
        ▼
  Traefik (port 80/443)
        │
        ├─ /api/* ──strip(/api)──► api-service (ClusterIP :80 → pod :3000)
        │                                │
        │                                ▼
        │                         PostgreSQL :5432
        │                         MinIO S3 :9000
        │
        └─ /* ──────────────────► frontend-service (ClusterIP :80 → pod :80)
```

### Namespace `default` — services applicatifs

#### API (Node.js / Express)

| Paramètre | Valeur |
|---|---|
| Image | `mvth1s/etnair-api:latest` |
| Port conteneur | `3000` |
| Réplicas initiaux | `2` |
| `revisionHistoryLimit` | `2` |
| CPU request / limit | `100m` / `500m` |
| Mémoire request / limit | `128Mi` / `256Mi` |
| Liveness probe | `GET /` — delay 30 s, period 20 s |
| Readiness probe | `GET /` — delay 10 s, period 10 s |
| Service | `api-service` NodePort `:80` → `:3000` (nodePort `30080`) |

Variables d'environnement injectées depuis le secret `pg-credentials` :
`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `DATABASE_URL`, `JWT_SECRET`.

#### Frontend (Vue.js / Nginx)

| Paramètre | Valeur |
|---|---|
| Image | `mvth1s/etnair-frontend:latest` |
| Port conteneur | `80` |
| Réplicas initiaux | `2` |
| Stratégie de rolling update | `maxUnavailable: 0`, `maxSurge: 1` |
| CPU request / limit | `50m` / `200m` |
| Mémoire request / limit | `64Mi` / `128Mi` |
| `terminationGracePeriodSeconds` | `10` |
| Liveness probe | `GET /` — delay 15 s, period 20 s |
| Readiness probe | `GET /` — delay 5 s, period 10 s |
| Service | `frontend-service` ClusterIP `:80` |

#### PostgreSQL

| Paramètre | Valeur |
|---|---|
| Image | `public.ecr.aws/docker/library/postgres:15` |
| Port conteneur | `5432` |
| Réplicas | `1` (pas de HA) |
| CPU request / limit | `100m` / `500m` |
| Mémoire request / limit | `256Mi` / `512Mi` |
| Stockage persistant | PVC `postgresql-data-pvc` — `5Gi`, `local-path`, `ReadWriteOnce` |
| Liveness / Readiness probe | `pg_isready -q` |
| Service | `postgresql` ClusterIP `:5432` |

Credentials injectés depuis le secret `pg-credentials` (clés `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`).

#### MinIO (stockage images)

Déployé via **Helm** dans le namespace `storage` (non inclus dans `kubectl apply -f k8s/`).

```bash
helm repo add minio https://charts.min.io/
helm install minio minio/minio --namespace storage --create-namespace
```

| Service | Type | Port interne | NodePort |
|---|---|---|---|
| API S3 | NodePort | `9000` | `31989` |
| Console web | NodePort | `9001` | `30618` |

Le SDK AWS (`aws-sdk`) est utilisé dans l'API pour accéder aux buckets. Les credentials sont injectés via le secret Kubernetes `minio-credentials` (namespace `storage`), puis exposés à l'API via les variables d'environnement `MINIO_ENDPOINT`, `MINIO_ACCESS_KEY`, `MINIO_SECRET_KEY`, `MINIO_BUCKET`.

### Namespace `monitoring` — stack d'observabilité

| Composant | Image | Port |
|---|---|---|
| Prometheus | `quay.io/prometheus/prometheus:v2.51.0` | `9090` (NodePort `30090`) |
| Grafana | `grafana/grafana:10.4.0` | `3000` (ClusterIP) |
| Loki | `grafana/loki:2.9.0` | `3100` (ClusterIP) |
| Promtail | `grafana/promtail:2.9.0` | `9080` (DaemonSet) |
| Alertmanager | `quay.io/prometheus/alertmanager:v0.27.0` | `9093` (ClusterIP) |
| kube-state-metrics | — | `8080` (ClusterIP) |

---

## 3. Déploiement

### Environnement de développement (Docker Compose)

Le fichier `docker-compose.yml` démarre quatre services sur un réseau bridge `etnair-network` :

| Service | Image / Build | Port exposé |
|---|---|---|
| `db` | `postgres:15-alpine` | — |
| `api` | `./api` (build local) | `3000:3000` |
| `front` | `./frontend/etnair-app` (build local) | `8080:80` |
| `pgadmin` | `dpage/pgadmin4` | `5050:80` |

```bash
# Démarrage
cp .env.example .env   # remplir les variables
docker compose up -d

# Accès
# API      → http://localhost:3000
# Frontend → http://localhost:8080
# pgAdmin  → http://localhost:5050
```

L'API est montée en volume (`./api:/app`) pour le hot-reload ; les `node_modules` sont isolés dans un volume nommé pour éviter les conflits hôte/conteneur.

### Environnement de production (K3s + GitHub Actions)

#### Pipeline CI/CD

Le workflow `.github/workflows/ci.yml` s'exécute à chaque `push` (toutes branches) et `pull_request`. Il est composé de quatre jobs séquentiels :

```
test ──► build-api  ──► deploy (self-hosted, main uniquement)
     └─► build-frontend ─┘
```

**Job `test`** (runner `ubuntu-latest`) :
- `npm install` dans `./api`
- `npm audit --audit-level=high` (non bloquant)
- `npm test` (non bloquant — permet les PR sans tests complets)

**Jobs `build-api` / `build-frontend`** (runner `ubuntu-latest`, déclenchés sur `main` et `dev`) :
- Authentification sur Docker Hub (`DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN`)
- Build et push avec deux tags : `<sha>` (immuable) et `latest`
- Le build frontend vérifie l'existence du `Dockerfile` avant de s'exécuter

**Job `deploy`** (runner `self-hosted` sur le nœud K3s, `main` uniquement) :
1. Création / mise à jour idempotente des secrets Kubernetes (`--dry-run=client -o yaml | kubectl apply -f -`) :
   - `pg-credentials` (namespace `default`)
   - `minio-credentials` (namespace `storage`)
   - `grafana-credentials` (namespace `monitoring`)
   - `pgadmin-credentials` (namespace `default`)
2. Génération du fichier de credentials Velero dans `/tmp/`
3. `kubectl apply -f k8s/` — applique récursivement tous les manifestes

#### Secrets GitHub Actions requis

| Secret | Usage |
|---|---|
| `DOCKERHUB_USERNAME` / `DOCKERHUB_TOKEN` | Push des images |
| `POSTGRES_USER` / `POSTGRES_PASSWORD` / `POSTGRES_DB` / `DATABASE_URL` | Secret K8s `pg-credentials` |
| `JWT_SECRET` | Injecté dans `pg-credentials` pour l'API |
| `MINIO_ROOT_USER` / `MINIO_ROOT_PASSWORD` / `MINIO_ACCESS_KEY` / `MINIO_SECRET_KEY` / `MINIO_ENDPOINT` / `MINIO_BUCKET` | Secret K8s `minio-credentials` |
| `GF_SECURITY_ADMIN_PASSWORD` | Secret K8s `grafana-credentials` |
| `PGADMIN_DEFAULT_EMAIL` / `PGADMIN_DEFAULT_PASSWORD` | Secret K8s `pgadmin-credentials` |
| `VELERO_AWS_ACCESS_KEY_ID` / `VELERO_AWS_SECRET_ACCESS_KEY` | Credentials de sauvegarde Velero |

---

## 4. Reverse proxy — Traefik Ingress

Traefik est intégré nativement à K3s. La configuration utilise des ressources CRD `traefik.containo.us/v1alpha1`.

### Middlewares

| Nom | Type | Paramètres |
|---|---|---|
| `redirect-https` | `redirectScheme` | HTTPS permanent |
| `api-strip-prefix` | `stripPrefix` | Préfixe `/api`, `forceSlash: false` — `/api/users` → `/users` |
| `security-headers` | `headers` | XSS filter, nosniff, frameDeny, HSTS 1 an, Referrer-Policy, Permissions-Policy |
| `rate-limit` | `rateLimit` | `average: 100`, `burst: 50` req/s |

### Routes

**IngressRoute `etnair-http`** (entrypoint `web` — port 80) :
- `Host(app.etnair.com)` → middleware `redirect-https`

**IngressRoute `etnair-https`** (entrypoint `websecure` — port 443) :

| Règle | Priorité | Middlewares | Service |
|---|---|---|---|
| `Host(app.etnair.com) && PathPrefix(/api)` | 20 | `api-strip-prefix`, `security-headers`, `rate-limit` | `api-service:80` |
| `Host(app.etnair.com)` | 10 | `security-headers` | `frontend-service:80` |

**IngressRoute `grafana-https`** (namespace `monitoring`) :
- `Host(grafana.etnair.com)` → `grafana:3000`

### TLS (cert-manager)

Le fichier `k8s/tls-cert-manager.yaml` définit :
- `ClusterIssuer` `letsencrypt-prod` et `letsencrypt-staging` (challenge HTTP-01 via Traefik)
- `Certificate` `etnair-tls` pour `app.etnair.com` (issuer : `letsencrypt-staging`, durée 90 j, renouvellement à 15 j)
- `Certificate` `grafana-tls` pour `grafana.etnair.com`

> **Note :** TLS non activé en environnement ETNA — voir §8.

---

## 5. Autoscaling (HPA)

### API — `api-hpa` (ressources CPU + mémoire)

```yaml
minReplicas: 1  |  maxReplicas: 5
CPU:    averageUtilization 50 %
Mémoire: averageUtilization 70 %
```

### API — `api-hpa-custom` (métrique Traefik)

HPA alternatif basé sur la métrique personnalisée `traefik_entrypoint_requests` fournie par l'adaptateur de métriques custom.

```yaml
minReplicas: 2  |  maxReplicas: 5
Métrique: traefik_entrypoint_requests — averageValue 100 req/pod

Comportement :
  scaleDown: stabilizationWindow 300 s — max 1 pod/60 s
  scaleUp:   stabilizationWindow  60 s — max 1 pod/30 s
```

> `api-hpa` et `api-hpa-custom` ciblent le même Deployment. Un seul doit être actif à la fois. Par défaut, c'est `api-hpa` (ressources standard) qui est appliqué ; `api-hpa-custom` nécessite un adaptateur de métriques custom installé.

### Frontend — `frontend-hpa`

```yaml
minReplicas: 2  |  maxReplicas: 6
CPU:    averageUtilization 60 %
Mémoire: averageUtilization 70 %

Comportement :
  scaleDown: stabilizationWindow 300 s — max 1 pod/60 s
  scaleUp:   stabilizationWindow  60 s — max 2 pods/60 s
```

---

## 6. Monitoring

Tout le stack s'exécute dans le namespace `monitoring`.

### Prometheus

- **Version :** `v2.51.0`
- **Rétention :** 15 jours (`--storage.tsdb.retention.time=15d`)
- **Scrape interval global :** 15 s
- **Stockage :** `emptyDir` limité à 5 Gi (non persistant entre redémarrages)
- **RBAC :** `ServiceAccount prometheus` avec `ClusterRole` en lecture sur nodes, pods, services, endpoints, ingresses

**Jobs de scrape configurés :**

| Job | Cible | Méthode |
|---|---|---|
| `kubernetes-pods` | Tous les pods annotés `prometheus.io/scrape: "true"` | Service discovery Kubernetes |
| `api` | `api-service.default.svc.cluster.local:3000/metrics` | Static config |
| `kube-state-metrics` | `kube-state-metrics.monitoring.svc.cluster.local:8080` | Static config |
| `kubernetes-nodes` | kubelet de chaque nœud (HTTPS) | Node SD + relabeling |
| `kubernetes-cadvisor` | cAdvisor de chaque nœud (HTTPS) | Node SD + relabeling |

### Grafana

- **Version :** `10.4.0`
- **Stockage :** PVC `grafana-data-pvc` — `2Gi`, `local-path`
- **Provisioning automatique** via ConfigMaps (datasources + dashboard-provider)

**DataSources provisionnées :**

| Nom | Type | URL |
|---|---|---|
| Prometheus | prometheus | `http://prometheus.monitoring.svc.cluster.local:9090` |
| Loki | loki | `http://loki.monitoring.svc.cluster.local:3100` |

**Dashboards ETNAir provisionnés** (dossier `ETNAir`, rafraîchissement 30 s) :

| UID | Titre | Panels clés |
|---|---|---|
| `etnair-http` | ETNAir — HTTP & Container Metrics | Request rate, Error rate 5xx (gauge), Response time P50/P95, CPU conteneurs, Mémoire conteneurs, Logs applicatifs (Loki) |
| `etnair-k8s` | ETNAir — Kubernetes Cluster Overview | Pod restarts (table), Pods not ready (stat), CPU usage by pod, Memory working set by pod, Network I/O by pod |

### Loki

- **Version :** `2.9.0`
- **Port :** `3100`
- **Stockage :** filesystem local (`emptyDir` 5 Gi — non persistant)
- **Schema :** `v13` (tsdb), period `24h`
- **Rétention des logs :** `168h` (7 jours) — les logs de plus de 7 jours sont rejetés

### Promtail

- **Version :** `2.9.0`
- **Mode :** `DaemonSet` (un pod par nœud)
- **Tolèrations :** nœuds `master` et `control-plane`
- **Pipeline de parsing :**
  - Tous les pods : labels `namespace`, `pod`, `app`, `container`, `node`
  - Pod API (`app=api`) : extraction JSON des champs `level`, `message`, `req.method`, `req.url`, `res.statusCode`
- **Sources :** `/var/log/pods`, `/var/lib/docker/containers`, `/var/log` (logs système)

### Alertmanager

- **Version :** `v0.27.0`
- **Transport :** SMTP Gmail `:587` (TLS requis)
- **Stockage :** `emptyDir` (non persistant)

**Groupement des alertes :**

| Sévérité | Receiver | `group_wait` | `repeat_interval` |
|---|---|---|---|
| `critical` | `email-critical` (adminsys + dev) | 10 s | 1 h |
| `warning` | `email-notifications` (adminsys) | 30 s | 4 h |
| défaut | `email-notifications` | 30 s | 12 h |

**Règles d'alerte définies** (`k8s/monitoring/prometheus-rules.yaml`) :

| Alerte | Groupe | Condition | `for` | Sévérité |
|---|---|---|---|---|
| `ApiDown` | api.rules | `up{job="api"} == 0` | 1 m | critical |
| `ApiHighErrorRate` | api.rules | taux 5xx > 5 % sur 5 m | 2 m | warning |
| `ApiHighLatency` | api.rules | P95 > 2 s sur 5 m | 5 m | warning |
| `PodCrashLooping` | pods.rules | `rate(kube_pod_container_status_restarts_total[15m]) > 0` | 5 m | warning |
| `PodNotReady` | pods.rules | `kube_pod_status_ready{condition="false"} == 1` | 5 m | warning |
| `ContainerHighCPU` | pods.rules | utilisation CPU > 80 % du limit | 5 m | warning |
| `ContainerHighMemory` | pods.rules | utilisation mémoire > 85 % du limit | 5 m | warning |
| `PostgreSQLDown` | postgresql.rules | pod postgresql non Ready | 1 m | critical |
| `NodeDiskPressure` | node.rules | disque utilisé > 80 % | 5 m | warning |
| `NodeMemoryPressure` | node.rules | mémoire utilisée > 90 % | 5 m | critical |

**Inhibition :** si `ApiDown` est actif, toutes les alertes `ApiHigh*` sont supprimées pour éviter le bruit.

---

## 7. Backup automatique

### CronJob `postgres-backup`

| Paramètre | Valeur |
|---|---|
| Schedule | `0 2 * * *` (chaque nuit à 02h00 UTC) |
| Image | `postgres:15` |
| Commande | `pg_dump -h postgresql -U etnair_user -d etnair_db > /backup/dump-$(date +%Y%m%d).sql` |
| `restartPolicy` | `OnFailure` |
| CPU request / limit | `50m` / `200m` |
| Mémoire request / limit | `64Mi` / `128Mi` |

### Volume de sauvegarde

| Paramètre | Valeur |
|---|---|
| PVC | `backup-pvc` |
| Capacité | `1Gi` |
| Access mode | `ReadWriteOnce` |
| Point de montage | `/backup` dans le conteneur |

Les dumps sont nommés `dump-YYYYMMDD.sql`. Aucune rotation automatique n'est configurée : le PVC de 1 Gi doit être surveillé pour éviter la saturation.

Le mot de passe PostgreSQL est récupéré depuis le secret `pg-credentials` (clé `POSTGRES_PASSWORD`) via la variable d'environnement `PGPASSWORD`.

---

## 8. Limitations connues

### TLS non activé

Les ressources `tls-cert-manager.yaml` et les blocs `tls:` des `IngressRoute` sont présents dans le dépôt mais **non fonctionnels** dans l'environnement ETNA.

**Raison :** Let's Encrypt requiert un challenge HTTP-01 accessible depuis Internet. Les VMs ETNA n'ont pas de DNS public résolvable (`app.etnair.com` et `grafana.etnair.com` ne pointent pas sur une IP publique). Le `ClusterIssuer` `letsencrypt-staging` est donc configuré mais les certificats ne peuvent pas être émis.

**Impact :** L'IngressRoute HTTPS (`websecure`) et le secret TLS `etnair-tls` ne sont pas disponibles. Traefik expose le trafic HTTP uniquement via le port 80 (entrypoint `web`). Les middlewares `security-headers` (HSTS) et `redirect-https` sont en place mais inopérants sans TLS réel.

**Solutions possibles :**
- Utiliser des certificats auto-signés avec un `ClusterIssuer` `selfsigned` (cert-manager)
- Configurer un tunnel (Cloudflare Tunnel, Tailscale) pour exposer l'IP privée ETNA
- Désactiver l'entrée TLS dans `ingress.yaml` et accéder en HTTP en attendant un DNS public

### Autres limitations

| Limitation | Détail |
|---|---|
| PostgreSQL sans HA | Un seul réplica — indisponibilité lors des redémarrages de pod |
| Loki et Alertmanager sans PVC | Stockage `emptyDir` — les logs et l'état des alertes sont perdus si le pod redémarre |
| MinIO déployé hors `kubectl apply` | Le déploiement Helm n'est pas inclus dans le job `deploy` du CI/CD, il doit être (ré)installé manuellement |
| `api-hpa` et `api-hpa-custom` coexistants | Les deux ciblent le même Deployment `api` — un seul HPA peut être actif ; `api-hpa-custom` nécessite un adaptateur de métriques custom non installé par défaut sur K3s |
| Images taggées `latest` | Le `imagePullPolicy: IfNotPresent` empêche K3s de re-puller l'image si le tag `latest` est déjà en cache local — forcer avec `kubectl rollout restart` après chaque déploiement |
