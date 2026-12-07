# KAS PREDICT

KAS PREDICT est l’analyseur football créé par **Kas Fumoja**, pour un public francophone en RDC. Cette version utilise Next.js App Router, TypeScript strict, Prisma/Postgres et un modèle Poisson déterministe. Gemini 2.5 Flash-Lite rédige uniquement le commentaire : il ne produit aucune probabilité, cote ou notation.

## Variables d’environnement

Copie `.env.example` en `.env` et renseigne `DATABASE_URL`, `GEMINI_API_KEY`, `ODDS_API_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `CRON_SECRET` et `NEXT_PUBLIC_SITE_URL`. Les clés restent côté serveur. Pour Vercel, ajoute-les dans Project Settings → Environment Variables. Pour GitHub, ajoute au minimum `GEMINI_API_KEY` dans Settings → Secrets and variables → Actions.

## Développement

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

Vérifications :

```bash
npm test
npm run typecheck
npm run build
```

## Routes

`/` affiche les onglets Direct, À venir, Terminés et Tous. `/api/fixtures?date=YYYY-MM-DD` récupère les fixtures ESPN. `/api/match/[id]` calcule les marchés et les scores exacts. `/api/predict` calcule une analyse et demande seulement deux phrases de commentaire à Gemini. `/api/bilan` prépare les statistiques publiques. `/api/cron/grade` est protégé par `CRON_SECRET` et est appelé par Vercel toutes les dix minutes.

Les probabilités sont figées au moment de la publication et les marchés doivent être notés à partir des données du match, jamais par l’IA. Les prédictions sont indicatives, réservées aux adultes et ne garantissent aucun gain.
