# Architecture ETNAir

## Vue d'ensemble

ETNAir est une plateforme de location courte durée (type Airbnb). Elle est composée d'un backend REST Node.js/Express, d'un frontend Vue.js, d'une base PostgreSQL, d'un stockage objet MinIO et d'une stack de monitoring complète. En production, tous les services tournent dans un cluster K3s (Kubernetes léger) ; en développement local, Docker Compose suffit.

## Schéma d'architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Internet / Navigateur               │
└─────────────────────────┬───────────────────────────────┘
                          │ HTTP :80 / HTTPS :443
                          ▼
              ┌───────────────────────┐
              │   Traefik Ingress     │  (intégré K3s)
              │  app.etnair.com       │
              └───────┬───────┬───────┘
                      │       │
          PathPrefix  │       │  /*
            /api      │       │
                      ▼       ▼
          ┌──────────────┐  ┌────────────────┐
          │  API Service │  │Frontend Service│
          │  NodePort    │  │  ClusterIP :80 │
          │  :80→:3000   │  │  (Nginx)       │
          └──────┬───────┘  └────────────────┘
                 │                 Image: mvth1s/etnair-frontend:latest
                 │  Express + Prisma
                 │  Image: mvth1s/etnair-api:latest
                 ▼
     ┌───────────────────────┐
     │   PostgreSQL :5432    │  ClusterIP
     │   (namespace default) │
     └───────────────────────┘
                 │
     ┌───────────────────────┐
     │  MinIO S3 :9000       │  NodePort (namespace storage)
     │  Console :9001        │
     └───────────────────────┘

┌─────────────────────────────────────────────────────────┐
│              Namespace monitoring                        │
│                                                         │
│  Prometheus :9090 ◄── scrape ── API / kubelet / cAdv.  │
│      │                                                  │
│      ▼                                                  │
│  Alertmanager :9093 ──► SMTP Gmail                      │
│      │                                                  │
│  Grafana :3000 ◄── Prometheus + Loki                    │
│  (IngressRoute grafana.etnair.com)                      │
│                                                         │
│  Loki :3100 ◄── Promtail (DaemonSet, tous les nœuds)   │
│  kube-state-metrics :8080                               │
└─────────────────────────────────────────────────────────┘
```

## Composants

### API — Node.js / Express

| Paramètre | Valeur |
|---|---|
| Image | `mvth1s/etnair-api:latest` |
| Framework | Express 4.x |
| ORM | Prisma 6.x |
| Auth | JWT (jsonwebtoken) |
| Validation | express-validator |
| Documentation | Swagger UI (`/docs`) |
| Metrics | endpoint `/metrics` (scrappé par Prometheus) |
| Port conteneur | `3000` |

### Frontend — Vue.js / Vite / Nginx

| Paramètre | Valeur |
|---|---|
| Image | `mvth1s/etnair-frontend:latest` |
| Framework | Vue.js 3 (Vite) |
| Router | Vue Router |
| State | Pinia |
| Port conteneur | `80` (Nginx sert le build statique) |

### Base de données — PostgreSQL 15

| Paramètre | Valeur |
|---|---|
| Image | `public.ecr.aws/docker/library/postgres:15` |
| Port | `5432` (ClusterIP, interne seulement) |
| Stockage | PVC `postgresql-data-pvc` — 5 Gi, `local-path` |
| Credentials | Secret K8s `pg-credentials` |

### Stockage objet — MinIO

| Paramètre | Valeur |
|---|---|
| Namespace | `storage` |
| Déployé via | Helm chart `minio/minio` |
| API S3 | NodePort `31989` (port interne `9000`) |
| Console web | NodePort `30618` (port interne `9001`) |
| Credentials | Secret K8s `minio-credentials` (namespace `storage`) |
| Client API | `aws-sdk` (compatible S3) |

### Monitoring (namespace `monitoring`)

| Composant | Image | Port | Accès |
|---|---|---|---|
| Prometheus | `quay.io/prometheus/prometheus:v2.51.0` | `9090` | NodePort `30090` |
| Grafana | `grafana/grafana:10.4.0` | `3000` | IngressRoute `grafana.etnair.com` |
| Loki | `grafana/loki:2.9.0` | `3100` | ClusterIP |
| Promtail | `grafana/promtail:2.9.0` | `9080` | DaemonSet |
| Alertmanager | `quay.io/prometheus/alertmanager:v0.27.0` | `9093` | ClusterIP |
| kube-state-metrics | — | `8080` | ClusterIP |

## Flux de données

```
[Navigateur]
    │  HTTPS
    ▼
[Traefik]  -- /api/* (strip /api) --> [API :3000]
           --         /*          --> [Frontend Nginx :80]

[API]  -- SQL via Prisma     --> [PostgreSQL :5432]
       -- HTTP S3 (aws-sdk)  --> [MinIO :9000]
       -- expose /metrics    --> [Prometheus :9090]

[Promtail]  -- collecte logs pods  --> [Loki :3100]
[Prometheus] -- alerte             --> [Alertmanager :9093]
[Alertmanager] -- email SMTP       --> [Gmail]
[Grafana]   -- query               --> [Prometheus]
            -- query               --> [Loki]
```

## Ports exposés par service

| Service | Type K8s | Port interne | Port externe |
|---|---|---|---|
| `api-service` | NodePort | `3000` | `30080` |
| `frontend-service` | ClusterIP | `80` | via Traefik |
| `postgresql` | ClusterIP | `5432` | — (interne seulement) |
| MinIO API S3 | NodePort | `9000` | `31989` |
| MinIO Console | NodePort | `9001` | `30618` |
| `prometheus` | NodePort | `9090` | `30090` |
| `grafana` | ClusterIP | `3000` | via Traefik (`grafana.etnair.com`) |
| `alertmanager` | ClusterIP | `9093` | — |
| `loki` | ClusterIP | `3100` | — |
| Traefik | LoadBalancer | `80` / `443` | `80` / `443` |
