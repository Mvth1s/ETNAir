# Tests de charge — k6

## Outil

[k6](https://k6.io/) version **2.0.0** — outil de test de charge open-source écrit en Go, scripts en JavaScript ES6.

## Script

Fichier : `k6-tests/load-test.js`

```javascript
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '30s', target: 10 },  // montée en charge
    { duration: '1m',  target: 10 },  // maintien
    { duration: '30s', target: 0  },  // descente
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // P95 < 500 ms
    http_req_failed:   ['rate<0.01'],  // taux d'erreur < 1 %
  },
};

export default function () {
  const res = http.get('http://localhost:3000');
  check(res, { 'status 200': (r) => r.status === 200 });
  sleep(1);
}
```

## Scénario de charge

| Phase | Durée | Utilisateurs virtuels |
|---|---|---|
| Montée en charge | 30 s | 0 → 10 |
| Maintien | 1 min | 10 |
| Descente | 30 s | 10 → 0 |

Durée totale : **2 minutes**

## Lancer un test

### Prérequis

- k6 installé : https://grafana.com/docs/k6/latest/set-up/install-k6/
- API accessible sur `localhost:3000` (Docker Compose ou port-forward K8s)

```bash
# Depuis la racine du projet
k6 run k6-tests/load-test.js
```

### Cibler un environnement différent

```bash
# Cibler l'environnement K3s via NodePort
k6 run -e BASE_URL=http://<IP-nœud>:30080 k6-tests/load-test.js
```

> Le script actuel cible `http://localhost:3000` en dur. Pour paramétrer l'URL, modifier la ligne `http.get(...)` pour utiliser `__ENV.BASE_URL || 'http://localhost:3000'`.

## Métriques k6 à surveiller

| Métrique | Description | Seuil configuré |
|---|---|---|
| `http_req_duration` | Durée totale de la requête HTTP | `p(95) < 500 ms` |
| `http_req_failed` | Taux de requêtes en erreur (non-2xx/3xx) | `< 1 %` |
| `http_reqs` | Nombre total de requêtes effectuées | — |
| `vus` | Nombre d'utilisateurs virtuels actifs | — |
| `vus_max` | Pic d'utilisateurs virtuels | — |
| `iterations` | Nombre d'itérations complètes | — |

### Résultats de référence obtenus

| Métrique | Valeur | Statut |
|---|---|---|
| P95 response time | 2.95 ms | ✅ (seuil 500 ms) |
| Taux d'erreur | 0 % | ✅ (seuil 1 %) |
| Requêtes totales | 917 | — |
| Durée | 2 min, 10 VUs | — |

## Lien avec l'HPA (autoscaling)

Les tests de charge k6 permettent de valider le comportement de l'HPA Kubernetes en conditions réelles.

### `api-hpa` (actif par défaut)

- Scale up déclenché si CPU > **50 %** de la limit (`500m`)
- Scale up déclenché si mémoire > **70 %** de la limit (`256Mi`)
- Plage : 1 → 5 réplicas

### `api-hpa-custom` (alternatif)

- Scale up déclenché si > **100 req/pod** (métrique Traefik)
- Fenêtre de stabilisation : 60 s avant scale up, 300 s avant scale down

### Procédure de test HPA

```bash
# 1. Observer l'HPA en temps réel dans un terminal
kubectl get hpa api-hpa -w

# 2. Dans un autre terminal, lancer le test k6
k6 run k6-tests/load-test.js

# 3. Observer les métriques Prometheus / Grafana
# Dashboard "ETNAir — Kubernetes Cluster Overview" → CPU usage by pod
```

> Avec 10 utilisateurs virtuels et un endpoint `/` léger, le test actuel ne déclenche pas de scale up. Pour valider l'HPA, augmenter `target` dans les stages ou cibler des endpoints plus intensifs (ex. `/rooms` avec jointures Prisma).
