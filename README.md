# KAS PREDICT

KAS PREDICT est l’analyseur football créé par **Kas Fumoja**. L’application affiche les matchs disponibles du jour, puis utilise Gemini côté serveur pour produire des probabilités, un score exact estimé et une alternative.

## Configuration de la clé Gemini

1. Dans GitHub, ouvre **Settings → Secrets and variables → Actions → New repository secret**.
2. Crée le secret `GEMINI_API_KEY` avec ta clé Google AI Studio.
3. Pour l’hébergement serverless utilisé par ce dépôt, ajoute aussi `GEMINI_API_KEY` dans les variables d’environnement de la plateforme de déploiement (par exemple Vercel). Un secret GitHub n’est pas automatiquement disponible dans le runtime d’une application déjà déployée.
4. Tu peux définir `GEMINI_MODEL` si tu veux changer de modèle. La valeur par défaut est `gemini-2.0-flash`.

En local, copie `.env.example` vers `.env` et renseigne la clé. Ne publie jamais `.env`, une clé `AIza...`, ni une clé d’un autre fournisseur dans le code.

## Fonctionnalités

- calendrier public des matchs du jour via `api/today.js` ;
- analyse Gemini structurée en JSON via `api/predict.js` ;
- probabilités pour les marchés principaux ;
- score exact principal et scénario alternatif ;
- interface mobile responsive et partage WhatsApp ;
- clé API uniquement côté serveur.

## Vérification

```bash
npm run check
```

Les prédictions sont indicatives et ne garantissent pas un résultat sportif.
