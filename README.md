# KAS PREDICT

KAS PREDICT est l’analyseur football créé par **Kas Fumoja**, pour un public francophone en RDC. Les probabilités sont calculées par un modèle Poisson déterministe. Gemini 2.5 Flash-Lite rédige uniquement le commentaire et peut être désactivé sans empêcher l’application de servir les pages.

## Déploiement simplifié

Le propriétaire ne crée qu’une seule variable :

```env
GEMINI_API_KEY=
```

Dans Vercel, utilise **Storage → Create Database → Postgres**. Les variables Postgres sont injectées automatiquement. L’application lit `POSTGRES_PRISMA_URL` puis `DATABASE_URL` pour l’URL applicative, et `POSTGRES_URL_NON_POOLING` puis `DIRECT_URL` pour les migrations. Aucune clé de cotes, Redis ou secret Cron n’est obligatoire.

Si `GEMINI_API_KEY` manque, l’application démarre quand même : les probabilités et l’historique fonctionnent, et le commentaire utilise un texte de repli généré côté serveur.

## Fonctionnement

- Fixtures et scores publics via ESPN.
- Cotes dérivées localement par `deriveOdds(probability)` ; aucune API externe obligatoire.
- Cache Next natif : 60 secondes pour les fixtures et 900 secondes pour une prédiction.
- Rate limit mémoire : 10 requêtes par minute par IP. Cette limite n’est pas partagée entre les instances Vercel ; le cache absorbe les répétitions.
- Cron Vercel toutes les dix minutes, accepté via `x-vercel-cron` ou `CRON_SECRET` si cette variable est fournie.
- Probabilités, score exact et résolution des marchés déterministes ; Gemini ne produit jamais de chiffre.

## Développement

```bash
npm install
npx prisma generate
npm test
npm run typecheck
npm run build
```

Les routes principales sont `/`, `/api/fixtures`, `/api/match/[id]`, `/api/predict`, `/api/bilan` et `/api/cron/grade`. Les prédictions sont indicatives, réservées aux adultes et ne garantissent aucun gain.
