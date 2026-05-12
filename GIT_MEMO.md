# 🦊 Git — Bonnes Pratiques & Commandes Essentielles

---

## 🚀 Commandes de base

### Initialisation
# Cloner un dépôt distant
```bash
git clone <url>
```

---

### Statut & Historique
# Voir les fichiers modifiés / non suivis
```bash
git status
```
# Historique complet des commits
```bash
git log
```
# Voir les modifications non indexées
```bash
git diff
```

---

### Ajouter des fichiers
# Ajouter un fichier spécifique
```bash
git add <fichier>
```

---

### Commiter
# Créer un commit avec un message
```bash
git commit -m "message"
```

---

### Pousser & Récupérer
# Pousser vers la branche distante courante
```bash
git push                        
```
# Pousser vers une branche spécifique
```bash
git push origin <branche>       
```
# Pousser et définir l'upstream (première fois)
```bash
git push -u origin <branche>    
```
# Récupérer et fusionner les changements distants
```bash
git pull                        
```
# Récupérer et rebaser (historique plus propre)
```bash
git pull --rebase               
```
# Récupérer sans fusionner
```bash
git fetch                       
```

---

### Branches
# Lister les branches locales
```bash
git branch                      
```
# Lister toutes les branches (locales + distantes)
```bash
git branch -a                   
```
# Créer une nouvelle branche
```bash
git branch <nom>                
```
# Supprimer une branche (si mergée)
```bash
git branch -d <nom>             
```
# Basculer sur une branche existante
```bash
git checkout <branche>          
```
# Créer et basculer sur une nouvelle branche
```bash
git checkout -b <branche>       
```
# Basculer (commande moderne)
```bash
git switch <branche>            
```
# Créer et basculer (commande moderne)
```bash
git switch -c <branche>         
```

## ✅ Bonnes pratiques

### 1. Convention de nommage des commits

Utiliser le format **Conventional Commits** :

```
<type>(<scope>): <description courte>

feat:     Nouvelle fonctionnalité
fix:      Correction de bug
docs:     Modification de documentation
style:    Formatage, espaces (pas de changement logique)
refactor: Refactorisation du code
test:     Ajout ou modification de tests
chore:    Maintenance, dépendances, CI/CD
perf:     Amélioration des performances
```

**Exemples :**
```bash
git commit -m "feat(auth): ajout de la connexion Google OAuth"
git commit -m "fix(api): correction du timeout sur /users"
git commit -m "docs: mise à jour du README Kubernetes"
git commit -m "chore: mise à jour des dépendances npm"
```

---

### 2. Convention de nommage des branches

```
main / master     → branche de production (stable)
develop           → branche d'intégration
feature/<nom>     → nouvelle fonctionnalité
fix/<nom>         → correction de bug
hotfix/<nom>      → correction urgente en production
release/<version> → préparation d'une release
chore/<nom>       → maintenance technique
```

**Exemples :**
```bash
git checkout -b feature/page-login
git checkout -b fix/bug-authentification
git checkout -b hotfix/correction-crash-prod
git checkout -b release/v2.1.0
```

---

### 3. Règles essentielles

- ✅ **Ne jamais pusher directement sur `main`** — toujours passer par une Pull Request
- ✅ **Un commit = une seule chose** — éviter les commits fourre-tout
- ✅ **Messages en anglais ou en français**, mais rester cohérent dans le projet
- ✅ **Faire des commits souvent** — des petits commits réguliers valent mieux qu'un gros commit
- ✅ **Toujours `git pull` avant de commencer à travailler** pour éviter les conflits
- ✅ **Utiliser `.gitignore`** pour ne jamais committer `node_modules`, `.env`, les logs, etc.
- ❌ **Ne jamais committer de secrets** (mots de passe, clés API, tokens) — utiliser des variables d'environnement
- ❌ **Ne jamais utiliser `git push --force`** sur une branche partagée (sauf `--force-with-lease`)

---

### 4. Workflow Git recommandé (Feature Branch Flow)

```bash
# 1. Se mettre à jour
git checkout main
git pull

# 2. Créer sa branche de travail
git checkout -b feature/ma-fonctionnalite

# 3. Travailler et committer régulièrement
git add .
git commit -m "feat: description de ce que j'ai fait"

# 4. Se resynchroniser avec main avant de pousser
git pull --rebase origin main

# 5. Pousser sa branche
git push -u origin feature/ma-fonctionnalite

# 6. Ouvrir une Pull Request sur GitLab / GitHub
# → Faire relire par un collègue avant de merger
```

---

### 5. `.gitignore` — Fichiers à ne jamais committer

```gitignore
# Dépendances
node_modules/
vendor/

# Variables d'environnement
.env
.env.local
.env.*.local

# Logs
*.log
logs/

# Build
dist/
build/
.next/

# IDE
.vscode/
.idea/
*.swp

# OS
.DS_Store
Thumbs.db

# Kubernetes secrets (si générés localement)
*-secret.yaml
kubeconfig
```

---

## 🔗 Ressources utiles

- [Documentation officielle Git](https://git-scm.com/doc)
- [Conventional Commits](https://www.conventionalcommits.org/)
- [GitLab Flow](https://docs.gitlab.com/ee/topics/gitlab_flow.html)
- [Git Cheat Sheet — GitHub](https://education.github.com/git-cheat-sheet-education.pdf)
- [Oh Shit, Git!](https://ohshitgit.com/fr) — Solutions aux erreurs courantes

---

*Bonne pratique finale : en cas de doute, `git status` est ton meilleur ami 🙂*
