# Base de données — ETNAir

## Ressources

| Fichier | Description |
|---|---|
| `db/ETNAir_db.pdf` | Schéma entité-relation visuel |
| `db/init/ETNAir_db.sql` | Script SQL d'initialisation (exécuté au premier démarrage du conteneur) |
| `etnair_dump.sql` (racine) | Dump complet de la base de données |

## Restaurer un dump

```bash
# Via Docker Compose (conteneur en cours d'exécution)
docker compose exec -T db psql -U <POSTGRES_USER> -d <POSTGRES_DB> < etnair_dump.sql

# Directement avec psql
psql -h localhost -p 5432 -U <POSTGRES_USER> -d <POSTGRES_DB> < etnair_dump.sql
```

## Connexion pgAdmin

pgAdmin est disponible sur `http://localhost:5050`. Pour se connecter à la base :

- **Host** : `db` (nom du service Docker Compose)
- **Port** : `5432`
- **Username** / **Password** / **Database** : valeurs de `.env`

---

## Modifier la structure de la base de données

Ce document liste tous les fichiers à modifier lorsque vous souhaitez changer la structure de la base de données (ajouter/supprimer une table, une colonne, une relation, etc.).

---

## Fichiers à modifier dans l'ordre

### 1. `db/ETNAir_db.pdf`

Le schéma visuel de la base de données (diagramme entité-relation).

- Mettre à jour le diagramme pour refléter les nouvelles tables, colonnes ou relations.
- Ce fichier sert de **référence visuelle** pour l'équipe.

---

### 2. `db/init/ETNAir_db.sql`

Le fichier SQL d'initialisation de la base de données.

- Ajouter, modifier ou supprimer les instructions `CREATE TABLE`, `ALTER TABLE`, `ADD FOREIGN KEY`, etc.
- Ce fichier est exécuté au démarrage du conteneur PostgreSQL pour créer la structure initiale.

**Exemple — ajouter une colonne :**
```sql
ALTER TABLE "users" ADD COLUMN "phone" varchar;
```

---

### 3. `api/prisma/schema.prisma`

Le schéma Prisma qui reflète la structure de la base de données côté API.

- Ajouter ou modifier les `model`, les champs, les relations et les `enum`.
- Après toute modification, exécuter les commandes suivantes :

```bash
npx prisma generate       # Régénère le Prisma Client
npx prisma db push        # Applique les changements à la DB (dev)
# ou
npx prisma migrate dev    # Crée une migration versionnée
```

**Exemple — ajouter un champ `phone` au modèle `User` :**
```prisma
model User {
  ...
  phone String? @db.VarChar
}
```

---

### 4. `api/src/controllers/controller_correspondant.js`

Le contrôleur qui gère la logique métier pour la ressource modifiée.

- Mettre à jour les requêtes Prisma (`prisma.model.create`, `.findMany`, `.update`, etc.) pour inclure les nouveaux champs ou relations.
- Ajouter de nouvelles fonctions si de nouvelles routes sont nécessaires.

**Exemple — inclure le champ `phone` dans la création d'un utilisateur :**
```javascript
const user = await prisma.user.create({
  data: {
    name,
    email,
    password,
    phone, // nouveau champ
    userType,
  },
});
```

---

### 5. `api/src/routes/route_correspondant.js`

Le fichier de routes Express pour la ressource modifiée.

- Ajouter, modifier ou supprimer les routes (`GET`, `POST`, `PUT`, `DELETE`) selon les nouveaux besoins.
- Lier chaque route à la fonction du contrôleur correspondant.

**Exemple — ajouter une route :**
```javascript
router.get('/users/:id/bookings', userController.getUserBookings);
```

---

### 6. `api/server.js`

Le point d'entrée du serveur Express.

- Si une **nouvelle ressource** (nouvelle table) est ajoutée, enregistrer son router ici.

**Exemple — enregistrer un nouveau router :**
```javascript
const newResourceRouter = require('./src/routes/newResource_routes');
app.use('/api/newresource', newResourceRouter);
```

> ⚠️ Ne pas modifier ce fichier si seule une colonne ou une relation est ajoutée à une table existante.

---

### 7. Swagger / tests API

La documentation interactive Swagger (`http://localhost:3000/docs`) est générée automatiquement depuis les annotations dans `api/src/routes/*.js`. Mettre à jour les annotations `@openapi` dans le fichier de routes correspondant si la structure des données change.

---

## Résumé rapide

| Fichier | Quand le modifier |
|---|---|
| `db/ETNAir_db.pdf` | Toujours (référence visuelle) |
| `db/init/ETNAir_db.sql` | Toujours (structure SQL) |
| `api/prisma/schema.prisma` | Toujours (modèle Prisma) |
| `api/src/controllers/controller_correspondant.js` | Si la logique métier change |
| `api/src/routes/route_correspondant.js` | Si des routes changent |
| `api/server.js` | Seulement si une nouvelle ressource est ajoutée |
