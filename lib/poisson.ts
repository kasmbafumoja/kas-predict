export type Matrix = number[][];
export type Scoreline = { home: number; away: number; probability: number };

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export function expectedGoals(input: { homeScored: number; homeConceded: number; awayScored: number; awayConceded: number; leagueHomeAvg?: number; leagueAwayAvg?: number }) {
  const lh = input.leagueHomeAvg ?? 1.45, la = input.leagueAwayAvg ?? 1.15;
  const home = clamp(((input.homeScored / lh) * (input.awayConceded / la) * lh * 1.12), 0.25, 3.5);
  const away = clamp(((input.awayScored / la) * (input.homeConceded / lh) * la), 0.25, 3.5);
  return { home, away };
}
function factorial(n: number): number { let r=1; for(let i=2;i<=n;i++) r*=i; return r; }
function poisson(k: number, lambda: number) { return Math.exp(-lambda) * Math.pow(lambda,k) / factorial(k); }
export function scoreMatrix(lambdaHome: number, lambdaAway: number, max = 8): Matrix {
  const matrix: Matrix=[];
  for(let h=0;h<=max;h++){ const row:number[]=[]; for(let a=0;a<=max;a++){ let p=poisson(h,lambdaHome)*poisson(a,lambdaAway); if(h<=1&&a<=1){ const rho=-0.05; if(h===0&&a===0)p*=1-rho*lambdaHome*lambdaAway; if(h===0&&a===1)p*=1+rho*lambdaHome; if(h===1&&a===0)p*=1+rho*lambdaAway; if(h===1&&a===1)p*=1-rho; } row.push(p); } matrix.push(row); }
  const total=matrix.flat().reduce((a,b)=>a+b,0); return matrix.map(r=>r.map(p=>p/total));
}
export function scorelines(lambdaHome:number,lambdaAway:number):Scoreline[]{const m=scoreMatrix(lambdaHome,lambdaAway);return m.flatMap((row,h)=>row.map((probability,away)=>({home:h,away,probability}))).sort((a,b)=>b.probability-a.probability);}
export function marketProbabilities(lambdaHome:number,lambdaAway:number){const m=scoreMatrix(lambdaHome,lambdaAway);let home=0,draw=0,away=0,over=0,btts=0;for(let h=0;h<m.length;h++)for(let a=0;a<m[h].length;a++){const p=m[h][a];if(h>a)home+=p;else if(h===a)draw+=p;else away+=p;if(h+a>=3)over+=p;if(h>0&&a>0)btts+=p;}return {"1":home,"X":draw,"2":away,over25:over,under25:1-over,bttsYes:btts,bttsNo:1-btts};}
