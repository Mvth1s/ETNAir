# MinIO - Stockage d'objets S3

MinIO est déployé sur le cluster K3s comme service de stockage d'objets compatible S3, utilisé pour stocker les images des annonces ETNAir.

## Déploiement

MinIO est déployé via Helm dans le namespace `storage` :

```bash
helm repo add minio https://charts.min.io/
helm install minio minio/minio --namespace storage --create-namespace
```

Vérifier l'état :

```bash
kubectl get pods -n storage
kubectl get svc -n storage
```

## Services exposés

| Service | Type | Port interne | Port externe |
|---|---|---|---|
| minio | NodePort | 9000 | 31989 |
| minio-console | NodePort | 9001 | 30618 |

## Informations de connexion

| Info | Valeur |
|---|---|
| API S3 | `http://172.16.248.60:31989` |
| Console web | `http://172.16.248.60:30618` |
| Region | `us-east-1` |

## Utilisateurs

| Utilisateur | Mot de passe | Rôle |
|---|---|---|
| minioadmin | minioadmin | Admin |
| dev | 12345678 | readwrite |

## Accès à la console

Ouvrir dans un navigateur : [http://172.16.248.60:30618](http://172.16.248.60:30618)

Se connecter avec les credentials admin.

## Intégration dans l'API Node.js

Installer le SDK AWS :

```bash
npm install aws-sdk
```

Configurer la connexion :

```javascript
const AWS = require('aws-sdk');

const s3 = new AWS.S3({
  endpoint: process.env.MINIO_ENDPOINT,
  accessKeyId: process.env.MINIO_ACCESS_KEY,
  secretAccessKey: process.env.MINIO_SECRET_KEY,
  s3ForcePathStyle: true,
  signatureVersion: 'v4',
  region: 'us-east-1',
});
```

Variables d'environnement à ajouter dans `.env` :

```env
MINIO_ENDPOINT=http://172.16.248.60:31989
MINIO_ACCESS_KEY=dev
MINIO_SECRET_KEY=12345678
MINIO_BUCKET=etnair-images
```

## Récupérer les credentials depuis Kubernetes

```bash
kubectl get secret minio -n storage -o jsonpath='{.data.rootUser}' | base64 -d && echo
kubectl get secret minio -n storage -o jsonpath='{.data.rootPassword}' | base64 -d && echo
```
