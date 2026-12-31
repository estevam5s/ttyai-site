type Tk = { input: number; output: number; reasoning: number; cache: { read: number; write: number } };
export type Stats = { sessions: number; subagents: number; prompts: number; steps: number; tokens: Tk; cost: number; tools: { mode: string; totals?: { calls: number; succeeded: number; failed: number }; usage?: { name: string; calls: number; succeeded: number; failed: number; durationP50?: number }[] }; activeDays: number; streak: number; activity: { date: string; steps: number }[]; models: { model: { id: string; providerID: string }; steps: number; tokens: Tk; cost: number }[] };
const T0: Tk = { input: 0, output: 0, reasoning: 0, cache: { read: 0, write: 0 } };
export const REST: Stats = { sessions: 0, subagents: 0, prompts: 0, steps: 0, tokens: T0, cost: 0, tools: { mode: "none" }, activeDays: 0, streak: 0, activity: [], models: [] };
const F = (d: number) => new Date(d).toLocaleDateString("sv-SE", { timeZone: "America/Sao_Paulo" });
export const dias = (n: number) => Array.from({ length: n }, (_, i) => { const d = F(Date.now() - (n - 1 - i) * 864e5); return { d, r: `${d.slice(8)}/${d.slice(5, 7)}` }; });
export const porDia = (l: { time: { created: number } }[], ds: { d: string }[]) => { const m = new Map<string, number>(); l.forEach((x) => m.set(F(x.time.created), (m.get(F(x.time.created)) ?? 0) + 1)); return ds.map((d) => m.get(d.d) ?? 0); };
export const curtoS = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi` : n >= 1e4 ? `${Math.round(n / 1000)} mil` : n.toLocaleString("pt-BR"));
