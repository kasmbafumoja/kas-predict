const hits = new Map<string, number[]>();
// Limite volontairement mémoire : elle n’est pas partagée entre instances Vercel.
export function limited(ip: string, max = 10, win = 60_000) {
  const now = Date.now();
  const list = (hits.get(ip) ?? []).filter((t) => now - t < win);
  if (list.length >= max) return true;
  list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return false;
}
