# Déploiement sur Render (étapes)

Le même service sert **les pages** (`index.html`, etc.) **et** l’API (`/api/login`, …). Tu n’as besoin que **d’un Web Service**.

## 1. Pousser le projet sur GitHub

Render se connecte à ton dépôt Git.

## 2. Créer une base PostgreSQL

- Dashboard Render → **New** → **PostgreSQL**
- Choisis un nom et une région, valide.
- Une fois créée, note que tu pourras la **lier** au Web Service (Render injecte `DATABASE_URL`).

## 3. Créer le Web Service (Node)

- **New** → **Web Service** → connecte le repo GitHub.
- **Root Directory** : laisse vide (racine du projet).
- **Runtime** : Node
- **Build command** : `npm install`
- **Start command** : `npm start`
- **Instance type** : Free si tu veux (le service peut s’endormir après inactivité).

## 4. Variables d’environnement

Dans le Web Service → **Environment** :

| Clé | Valeur |
|-----|--------|
| `NODE_ENV` | `production` |
| `DATABASE_URL` | Utilise **Link Database** pour lier la Postgres créée à l’étape 2 (Render remplit l’URL). |

Optionnel : `PUBLIC_CODES_LIST=1` pour activer `GET /api/codes` (liste des codes — désactivé par défaut).

## 5. Déployer

Clique **Deploy**. Quand c’est vert, ouvre l’URL du type `https://ton-service.onrender.com` : tu dois voir la page d’accueil.

## 6. Front-end (`config.js`)

- `window.API_BASE_URL = ""` convient quand **site et API** sont sur **la même URL** (cas actuel).
- Si un jour tu sépares l’API sur un autre domaine, mets l’URL complète sans slash final.

## 7. Dépannage

- **Build failed** : vérifie que `package.json` est à la racine et que `npm install` passe en local.
- **Erreur base** : `DATABASE_URL` manquant ou Postgres non liée.
- **Page blanche** : attends la fin du déploiement ; vérifie les logs du service.
