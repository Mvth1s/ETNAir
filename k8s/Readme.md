# ☸️ Kubernetes — Configuration du Projet

## 📁 Fichiers

### `api-deployment.yaml`
Déploie l'**API applicative** dans le cluster Kubernetes.  
Définit l'image Docker à utiliser, le nombre de réplicas, les variables d'environnement et les ressources CPU/mémoire allouées.

---

### `api-service.yaml`
Expose l'**API** à l'intérieur du cluster (ou vers l'extérieur).  
Permet aux autres pods ou à l'ingress de communiquer avec l'API via un nom DNS stable et un port fixe.

---

### `postgresql-deployment.yaml`
Déploie l'instance **PostgreSQL** (base de données) dans le cluster.  
Définit l'image Postgres, les variables de connexion (nom de BDD, user) et monte le volume de stockage persistant.

---

### `postgresql-service.yaml`
Expose **PostgreSQL** en interne dans le cluster.  
Permet à l'API de se connecter à la base de données via un nom d'hôte stable (ex : `postgresql-service:5432`).

---

### `secret-postgres.yaml`
Stocke les **informations sensibles** de PostgreSQL (mot de passe, utilisateur) encodées en base64.  
Ces secrets sont injectés dans les pods sans jamais apparaître en clair dans les autres fichiers YAML.

> ⚠️ Ne jamais committer les valeurs décodées en clair dans Git.

---

### 📂 `monitoring/`
Dossier contenant la configuration du **stack de monitoring** (Prometheus + Grafana).  
Voir le README dédié dans ce dossier.

---

## 🔗 Liens utiles

### 📊 Grafana — Dashboards & visualisation
```bash
http://172.16.248.60:31918
```
