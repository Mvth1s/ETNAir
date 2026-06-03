# Monitoring — ETNAir

Toute la stack de monitoring est déployée dans le namespace `monitoring`.

## Services déployés

| Composant | Image | Version | Port |
|---|---|---|---|
| Prometheus | `quay.io/prometheus/prometheus` | v2.51.0 | `9090` (NodePort `30090`) |
| Grafana | `grafana/grafana` | 10.4.0 | `3000` (ClusterIP) |
| Loki | `grafana/loki` | 2.9.0 | `3100` (ClusterIP) |
| Promtail | `grafana/promtail` | 2.9.0 | `9080` (DaemonSet) |
| Alertmanager | `quay.io/prometheus/alertmanager` | v0.27.0 | `9093` (ClusterIP) |
| kube-state-metrics | — | — | `8080` (ClusterIP) |

## Manifestes K8s concernés (`k8s/monitoring/`)

| Fichier | Contenu |
|---|---|
| `prometheus-deployment.yaml` | Namespace, RBAC (ClusterRole/Binding), ConfigMap scrape, Deployment, Service NodePort |
| `prometheus-rules.yaml` | ConfigMap avec les règles d'alerte PromQL |
| `grafana-deployment.yaml` | PVC 2 Gi, Deployment, Service ClusterIP |
| `grafana-provisioning.yaml` | ConfigMaps : datasources (Prometheus + Loki), dashboards provider, dashboards JSON |
| `loki-deployment.yaml` | Deployment Loki, Service ClusterIP |
| `promtail-deployment.yaml` | DaemonSet Promtail (un pod par nœud) |
| `alertmanager-deployment.yaml` | Deployment Alertmanager, Service ClusterIP |
| `kube-state-metrics.yaml` | Deployment kube-state-metrics, Service ClusterIP |

## Prometheus

- **Rétention :** 15 jours
- **Scrape interval :** 15 s
- **Stockage :** `emptyDir` limité à 5 Gi (non persistant entre redémarrages)

### Jobs de scrape configurés

| Job | Cible | Méthode |
|---|---|---|
| `kubernetes-pods` | Pods annotés `prometheus.io/scrape: "true"` | Service discovery Kubernetes |
| `api` | `api-service.default.svc.cluster.local:3000/metrics` | Config statique |
| `kube-state-metrics` | `kube-state-metrics.monitoring.svc.cluster.local:8080` | Config statique |
| `kubernetes-nodes` | Kubelet de chaque nœud (HTTPS) | Node SD + relabeling |
| `kubernetes-cadvisor` | cAdvisor de chaque nœud (HTTPS) | Node SD + relabeling |

### Métriques surveillées

| Domaine | Métriques clés |
|---|---|
| HTTP API | Taux de requêtes, taux d'erreurs 5xx, latence P50/P95 |
| CPU conteneurs | `container_cpu_usage_seconds_total` (cAdvisor) |
| Mémoire conteneurs | `container_memory_working_set_bytes` (cAdvisor) |
| Pods K8s | Restarts, pods not ready (`kube_pod_*` via kube-state-metrics) |
| Nœuds | Utilisation disque, mémoire nœud |
| Uptime | `up{job="api"}`, `up{job="postgresql"}` |

## Grafana

### Accès

| Paramètre | Valeur |
|---|---|
| URL en prod | `https://grafana.etnair.com` (via Traefik IngressRoute) |
| URL directe (NodePort) | `http://<IP-nœud>:31918` |
| Identifiant admin | Valeur du secret K8s `grafana-credentials` → clé `admin-user` |
| Mot de passe admin | Valeur du secret K8s `grafana-credentials` → clé `admin-password` |
| Stockage | PVC `grafana-data-pvc` — 2 Gi (`local-path`) |

### DataSources provisionnées automatiquement

| Nom | Type | URL interne |
|---|---|---|
| Prometheus | prometheus | `http://prometheus.monitoring.svc.cluster.local:9090` |
| Loki | loki | `http://loki.monitoring.svc.cluster.local:3100` |

### Dashboards ETNAir provisionnés (dossier `ETNAir`, rafraîchissement 30 s)

| UID | Titre | Panels clés |
|---|---|---|
| `etnair-http` | ETNAir — HTTP & Container Metrics | Request rate, Error rate 5xx (gauge), Response time P50/P95, CPU/Mémoire conteneurs, Logs applicatifs (Loki) |
| `etnair-k8s` | ETNAir — Kubernetes Cluster Overview | Pod restarts (table), Pods not ready (stat), CPU/Mémoire/Réseau par pod |

## Loki

- **Schema :** v13 (tsdb), période 24 h
- **Rétention des logs :** 168 h (7 jours)
- **Stockage :** `emptyDir` 5 Gi (non persistant entre redémarrages)

## Promtail

- **Mode :** DaemonSet (un pod par nœud, y compris master/control-plane)
- **Sources :** `/var/log/pods`, `/var/lib/docker/containers`, `/var/log`
- **Pipeline :** labels `namespace`, `pod`, `app`, `container`, `node` pour tous les pods
- **Parsing JSON API** (pod `app=api`) : extraction des champs `level`, `message`, `req.method`, `req.url`, `res.statusCode`

## Alertmanager

- **Transport :** SMTP Gmail `:587` (TLS requis)
- **Stockage :** `emptyDir` (état perdu si redémarrage)

### Groupement et routage des alertes

| Sévérité | Receiver | `group_wait` | `repeat_interval` |
|---|---|---|---|
| `critical` | `email-critical` (adminsys + dev) | 10 s | 1 h |
| `warning` | `email-notifications` (adminsys) | 30 s | 4 h |
| défaut | `email-notifications` | 30 s | 12 h |

**Inhibition :** si `ApiDown` est actif, les alertes `ApiHigh*` sont supprimées.

### Règles d'alerte (`k8s/monitoring/prometheus-rules.yaml`)

| Alerte | Condition | `for` | Sévérité |
|---|---|---|---|
| `ApiDown` | `up{job="api"} == 0` | 1 m | critical |
| `ApiHighErrorRate` | Taux 5xx > 5 % sur 5 m | 2 m | warning |
| `ApiHighLatency` | P95 > 2 s sur 5 m | 5 m | warning |
| `PodCrashLooping` | Rate restarts > 0 sur 15 m | 5 m | warning |
| `PodNotReady` | `kube_pod_status_ready{condition="false"} == 1` | 5 m | warning |
| `ContainerHighCPU` | CPU > 80 % du limit | 5 m | warning |
| `ContainerHighMemory` | Mémoire > 85 % du limit | 5 m | warning |
| `PostgreSQLDown` | Pod postgresql non Ready | 1 m | critical |
| `NodeDiskPressure` | Disque > 80 % | 5 m | warning |
| `NodeMemoryPressure` | Mémoire nœud > 90 % | 5 m | critical |
