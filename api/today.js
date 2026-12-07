const competitions = [
  ["eng.1", "Premier League"],
  ["esp.1", "La Liga"],
  ["ita.1", "Serie A"],
  ["ger.1", "Bundesliga"],
  ["fra.1", "Ligue 1"],
  ["uefa.champions", "Ligue des champions"],
  ["uefa.europa", "Ligue Europa"],
  ["ned.1", "Eredivisie"]
];

function dateForTimezone(date = new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Kinshasa" }).format(date).replaceAll("-", "");
}

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ success: false, error: "Méthode non autorisée" });
  const date = dateForTimezone();

  try {
    const results = await Promise.all(competitions.map(async ([league, label]) => {
      try {
        const url = `https://site.api.espn.com/apis/site/v2/sports/soccer/${league}/scoreboard?dates=${date}`;
        const response = await fetch(url, { headers: { "User-Agent": "KAS-Predict/1.0" } });
        if (!response.ok) return [];
        const data = await response.json();
        return (data.events || []).map((event) => {
          const competition = event.competitions?.[0];
          const teams = competition?.competitors || [];
          const home = teams.find((team) => team.homeAway === "home")?.team?.displayName;
          const away = teams.find((team) => team.homeAway === "away")?.team?.displayName;
          return home && away ? {
            id: event.id,
            match: `${home} vs ${away}`,
            home,
            away,
            league: label,
            start: event.date,
            status: event.status?.type?.shortDetail || "À venir"
          } : null;
        }).filter(Boolean);
      } catch (error) {
        console.error(`Fixtures ${league}`, error.message);
        return [];
      }
    }));

    const matches = results.flat().sort((a, b) => new Date(a.start) - new Date(b.start)).slice(0, 30);
    res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
    return res.status(200).json({ success: true, date: `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6)}`, matches });
  } catch (error) {
    console.error("Today fixtures error", error);
    return res.status(500).json({ success: false, error: "Impossible de charger les matchs du jour." });
  }
}
