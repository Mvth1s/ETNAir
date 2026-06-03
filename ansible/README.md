# Ansible Playbook — ETNAir Infrastructure

## Description

Ce playbook Ansible automatise l'installation et la configuration complète de l'infrastructure ETNAir sur une VM.

Il remplace toutes les commandes manuelles par une seule commande, et permet à n'importe quel membre de l'équipe de recréer l'environnement from scratch.

## Prérequis

- Ubuntu/Debian
- Accès sudo
- Ansible installé :

```bash
sudo apt install ansible -y
```

## Utilisation

```bash
# Depuis la racine du dépôt cloné sur la VM
ansible-playbook ansible/playbook.yml -e "ansible_user=TON_USERNAME"
```

Variables d'environnement requises au moment de l'exécution :

| Variable | Usage |
|---|---|
| `MINIO_ROOT_USER` | Utilisateur root MinIO |
| `MINIO_ROOT_PASSWORD` | Mot de passe root MinIO |

```bash
MINIO_ROOT_USER=<user> MINIO_ROOT_PASSWORD=<pass> \
  ansible-playbook ansible/playbook.yml -e "ansible_user=TON_USERNAME"
```

## Ce que fait le playbook

| Étape | Description |
|-------|-------------|
| Install K3s | Installe le cluster Kubernetes |
| Set KUBECONFIG | Configure l'accès kubectl/helm |
| Add Helm repos | Ajoute gitlab, minio, portainer |
| Deploy MinIO | Stockage S3 (namespace storage) |
| Deploy Prometheus | Monitoring (namespace monitoring) |
| Deploy Grafana | Dashboard monitoring (namespace monitoring) |
| Apply PostgreSQL secret | Applique `k8s/secret-postgres.yaml` — credentials base de données |
| Apply PostgreSQL deployment | Applique `k8s/postgresql-deployment.yaml` |
| Apply PostgreSQL service | Applique `k8s/postgresql-service.yaml` |
| Setup backup CronJob | Applique `k8s/postgres-backup-cronjob.yaml` — backup à 02h00 UTC |

> **Note :** Le playbook déploie un sous-ensemble de l'infrastructure (K3s, MinIO, PostgreSQL, Prometheus, Grafana). Pour le déploiement complet incluant l'API, le frontend et la stack monitoring complète, utiliser le pipeline CI/CD (voir [`docs/CICD.md`](../docs/CICD.md)).

## Structure
```
ansible/
├── playbook.yml   # Playbook principal
└── README.md      # Ce fichier
```

## Résultat attendu
```
PLAY RECAP
localhost : ok=11 changed=9 unreachable=0 failed=0 skipped=0 ignored=0
```
