# Tests de charge — k6

## Prérequis
- k6 **v2.0.0** installé ([installation](https://grafana.com/docs/k6/latest/set-up/install-k6/))
- API accessible sur `localhost:3000`

## Lancer le test
```bash
k6 run k6-tests/load-test.js
```

## Scénario
| Phase | Durée | Utilisateurs |
|---|---|---|
| Montée en charge | 30s | 0 → 10 |
| Maintien | 1m | 10 |
| Descente | 30s | 10 → 0 |

## Seuils de performance
- Temps de réponse p(95) < 500ms
- Taux d'erreur < 1%

## Résultats obtenus
- p(95) = 2.95ms ✅
- Taux d'erreur = 0% ✅
- 917 requêtes sur 2 minutes, 10 utilisateurs simultanés

## HPA (Horizontal Pod Autoscaler)
- Fichier : `k8s/api-hpa.yaml`
- Scale up si CPU > 50 % ou mémoire > 70 %
- Min replicas : 1 / Max replicas : 5

Pour observer l'autoscaling pendant un test :
```bash
kubectl get hpa api-hpa -w
```

Documentation complète : [`docs/LOAD_TESTING.md`](../docs/LOAD_TESTING.md)
