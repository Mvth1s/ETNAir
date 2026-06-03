# Kubernetes — ETNAir

Configuration Kubernetes pour le déploiement en production sur K3s.

Pour la documentation complète : [`docs/KUBERNETES.md`](../docs/KUBERNETES.md)

## Namespaces

| Namespace | Contenu |
|---|---|
| `default` | API, Frontend, PostgreSQL, CronJob backup |
| `monitoring` | Prometheus, Grafana, Loki, Promtail, Alertmanager, kube-state-metrics |
| `storage` | MinIO (déployé via Helm séparément) |

## Secrets requis avant `kubectl apply`

Les secrets suivants doivent exister avant de déployer. En production, ils sont créés automatiquement par le pipeline CI/CD.

```bash
# Secret applicatif (namespace default)
kubectl create secret generic pg-credentials \
  --from-literal=POSTGRES_USER=<valeur> \
  --from-literal=POSTGRES_PASSWORD=<valeur> \
  --from-literal=POSTGRES_DB=<valeur> \
  --from-literal=DATABASE_URL=<valeur> \
  --from-literal=JWT_SECRET=<valeur> \
  --from-literal=DB_USER=<valeur> \
  --from-literal=DB_PASSWORD=<valeur> \
  --from-literal=DB_NAME=<valeur>

# Secret Grafana (namespace monitoring)
kubectl create namespace monitoring --dry-run=client -o yaml | kubectl apply -f -
kubectl create secret generic grafana-credentials \
  --namespace=monitoring \
  --from-literal=admin-user=<valeur> \
  --from-literal=admin-password=<valeur>
```

## Déploiement

```bash
# 1. MinIO via Helm (une seule fois)
helm repo add minio https://charts.min.io/
helm install minio minio/minio --namespace storage --create-namespace

# 2. Tous les manifestes K8s
kubectl apply -f k8s/
```

> `kubectl apply -f k8s/` applique récursivement `k8s/frontend/` et `k8s/monitoring/`.

## Fichiers

### Applicatifs

| Fichier | Description |
|---|---|
| `api-deployment.yaml` | Deployment API (image `mvth1s/etnair-api:latest`, 2 réplicas) |
| `api-service.yaml` | Service NodePort `:80 → :3000` (nodePort `30080`) |
| `api-hpa.yaml` | HPA API — CPU 50 % + mémoire 70 % (1–5 réplicas) |
| `api-hpa-custom.yaml` | HPA API alternatif — métrique Traefik (nécessite adaptateur custom) |
| `frontend/frontend-deployment.yaml` | Deployment Frontend (image `mvth1s/etnair-frontend:latest`, 2 réplicas) |
| `frontend/frontend-service.yaml` | Service ClusterIP `:80` |
| `frontend/frontend-hpa.yaml` | HPA Frontend — CPU 60 % + mémoire 70 % (2–6 réplicas) |
| `postgresql-deployment.yaml` | PostgreSQL + PVC 5 Gi + Service ClusterIP |
| `postgres-backup-cronjob.yaml` | CronJob pg_dump — tous les jours à 02h00 UTC |
| `minio-secret.yaml` | Template secret MinIO (ne pas appliquer tel quel) |
| `ingress.yaml` | Traefik IngressRoutes + middlewares |
| `tls-cert-manager.yaml` | TLS Let's Encrypt (non activé — voir `docs/INFRASTRUCTURE.md §8`) |

### Monitoring (`monitoring/`)

| Fichier | Description |
|---|---|
| `prometheus-deployment.yaml` | Prometheus v2.51.0 (NodePort `30090`) |
| `prometheus-rules.yaml` | Règles d'alerte PromQL (10 alertes) |
| `grafana-deployment.yaml` | Grafana 10.4.0 + PVC 2 Gi |
| `grafana-provisioning.yaml` | ConfigMaps datasources + dashboards |
| `loki-deployment.yaml` | Loki 2.9.0 |
| `promtail-deployment.yaml` | Promtail DaemonSet |
| `alertmanager-deployment.yaml` | Alertmanager v0.27.0 |
| `kube-state-metrics.yaml` | kube-state-metrics |

## Commandes de vérification

```bash
kubectl get pods -A
kubectl get svc -A
kubectl get hpa
kubectl get pvc
kubectl logs -f deployment/api
kubectl describe ingress
```

## Accès Grafana

- Via Traefik : `https://grafana.etnair.com`
- Credentials : secret K8s `grafana-credentials` (namespace `monitoring`)
