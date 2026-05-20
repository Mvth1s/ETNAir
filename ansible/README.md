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
cd ~/etnair/ansible
ansible-playbook playbook.yml -e "ansible_user=TON_USERNAME"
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
| Apply PostgreSQL secret | Credentials base de données |
| Apply PostgreSQL deployment | Déploiement PostgreSQL sur K8s |
| Apply PostgreSQL service | Exposition PostgreSQL en ClusterIP |
| Setup backup CronJob | Backup automatique PostgreSQL à 2h chaque nuit |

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
