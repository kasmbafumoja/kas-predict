const MODEL = process.env.GEMINI_MODEL || "gemini-2.0-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const predictionSchema = {
  type: "object",
  properties: {
    match_corrige: { type: "string" },
    date_analyse: { type: "string" },
    niveau_donnees: { type: "string" },
    analyse_globale: { type: "string" },
    score_exact: {
      type: "object",
      properties: {
        score: { type: "string" },
        probabilite: { type: "number" },
        alternative: { type: "string" }
      },
      required: ["score", "probabilite", "alternative"]
    },
    events: {
      type: "object",
      properties: {
        issue_1N2: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] },
        double_chance: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] },
        plus_moins_25: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] },
        btts: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] },
        nombre_buts: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] },
        corners: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] },
        cartons_jaunes: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] },
        buteur_top1: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] },
        mi_temps: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] },
        premier_buteur: { type: "object", properties: { option: { type: "string" }, probabilite: { type: "number" } }, required: ["option", "probabilite"] }
      },
      required: ["issue_1N2", "double_chance", "plus_moins_25", "btts", "nombre_buts", "corners", "cartons_jaunes", "buteur_top1", "mi_temps", "premier_buteur"]
    },
    pari_le_plus_sur: { type: "object", properties: { selection: { type: "string" }, confiance: { type: "number" } }, required: ["selection", "confiance"] },
    pari_equilibre: { type: "object", properties: { selection: { type: "string" }, confiance: { type: "number" } }, required: ["selection", "confiance"] },
    pari_plus_risque: { type: "object", properties: { selection: { type: "string" }, confiance: { type: "number" } }, required: ["selection", "confiance"] },
    conseil_final: { type: "string" }
  },
  required: ["match_corrige", "date_analyse", "niveau_donnees", "analyse_globale", "score_exact", "events", "pari_le_plus_sur", "pari_equilibre", "pari_plus_risque", "conseil_final"]
};

const systemPrompt = `Tu es KAS PREDICT, l'analyste football officiel créé par Kas Fumoja.
Analyse le match fourni avec une approche prudente, claire et utile. La date courante est ${new Date().toISOString().slice(0, 10)}.
Tu dois répondre uniquement en JSON conforme au schéma demandé.

Règles importantes :
- N'invente jamais de club, compétition, joueur, blessure ou statistique récente.
- Si les données réelles manquent, indique-le dans niveau_donnees et réduis la confiance. Pour un buteur, utilise "Donnée indisponible" plutôt que d'inventer un nom.
- Toutes les probabilités sont des nombres entre 0 et 100, sans symbole %.
- Le score exact est une estimation très incertaine : donne un score principal et une alternative.
- Donne des choix distincts pour le pari sûr, équilibré et risqué.
- Réponds en français, avec des phrases courtes.\n`;

function jsonResponse(res, status, body) {
  res.status(status).json(body);
}

export default async function handler(req, res) {
  if (req.method !== "POST") return jsonResponse(res, 405, { success: false, error: "Méthode non autorisée" });
  if (!process.env.GEMINI_API_KEY) return jsonResponse(res, 500, { success: false, error: "GEMINI_API_KEY n'est pas configurée dans l'environnement serveur." });

  const match = typeof req.body?.match === "string" ? req.body.match.trim().slice(0, 180) : "";
  if (match.length < 5) return jsonResponse(res, 400, { success: false, error: "Indique un match valide, par exemple : Arsenal vs Chelsea." });

  try {
    const response = await fetch(`${GEMINI_URL}?key=${encodeURIComponent(process.env.GEMINI_API_KEY)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: `Analyse ce match : ${match}` }] }],
        generationConfig: { temperature: 0.25, responseMimeType: "application/json", responseSchema: predictionSchema }
      })
    });

    const payload = await response.json();
    if (!response.ok) {
      console.error("Gemini error", response.status, payload);
      return jsonResponse(res, 502, { success: false, error: "Gemini n'est pas disponible actuellement. Vérifie la clé et le quota." });
    }

    const content = payload.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!content) return jsonResponse(res, 502, { success: false, error: "Réponse Gemini vide." });
    const prediction = JSON.parse(content);
    return jsonResponse(res, 200, { success: true, prediction });
  } catch (error) {
    console.error("Prediction error", error);
    return jsonResponse(res, 500, { success: false, error: "Erreur serveur pendant l'analyse." });
  }
}
