export type Rep = { farm_id: string; disease_id: string; crop: string; lat: number; lon: number; district: string; severity: string; ts: number; sample?: boolean };
export const RADIUS_KM = 5, MIN_FARMS = 4, WINDOW = 14 * 864e5;
export const hav = (a: number, b: number, c: number, d: number) => {
  const p = Math.PI / 180, x = Math.sin(((c - a) * p) / 2) ** 2 + Math.cos(a * p) * Math.cos(c * p) * Math.sin(((d - b) * p) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};
// Sample reports (from the AgriPulse project) so the map is not empty
const SEED: [string, string, string, number, number, string, string][] = [
  ["s1", "rice_blast", "Rice", 24.85, 89.37, "Bogura", "high"], ["s2", "rice_blast", "Rice", 24.87, 89.4, "Bogura", "high"],
  ["s3", "rice_blast", "Rice", 24.83, 89.35, "Bogura", "high"], ["s4", "rice_blast", "Rice", 24.86, 89.34, "Bogura", "high"],
  ["s5", "tomato_late_blight", "Tomato", 25.75, 89.25, "Rangpur", "high"], ["s6", "tomato_late_blight", "Tomato", 25.78, 89.27, "Rangpur", "high"],
  ["s7", "potato_late_blight", "Potato", 25.63, 88.64, "Dinajpur", "high"], ["s8", "brinjal_shoot_borer", "Brinjal (eggplant)", 23.46, 91.18, "Cumilla", "medium"],
  ["s9", "rice_brown_spot", "Rice", 22.82, 89.55, "Khulna", "medium"], ["s10", "maize_rust", "Maize", 24.37, 88.6, "Rajshahi", "medium"],
  ["s11", "rice_bacterial_blight", "Rice", 24.9, 91.87, "Sylhet", "high"],
];
export const seed = (): Rep[] => SEED.map((r, i) => ({ farm_id: r[0], disease_id: r[1], crop: r[2], lat: r[3], lon: r[4], district: r[5], severity: r[6], ts: Date.now() - i * 9 * 36e5, sample: true }));
export function alerts(reps: Rep[]) {
  const now = Date.now(), recent = reps.filter((r) => now - r.ts <= WINDOW), out: { disease_id: string; lat: number; lon: number; farms: number }[] = [];
  for (const r of recent) {
    const near = new Set(recent.filter((o) => o.disease_id === r.disease_id && hav(r.lat, r.lon, o.lat, o.lon) <= RADIUS_KM).map((o) => o.farm_id));
    if (near.size < MIN_FARMS || out.some((a) => a.disease_id === r.disease_id && hav(a.lat, a.lon, r.lat, r.lon) <= RADIUS_KM)) continue;
    out.push({ disease_id: r.disease_id, lat: r.lat, lon: r.lon, farms: near.size });
  }
  return out;
}
export const nearCount = (reps: Rep[], r: Rep) => new Set(reps.filter((o) => o.disease_id === r.disease_id && Date.now() - o.ts <= WINDOW && hav(r.lat, r.lon, o.lat, o.lon) <= RADIUS_KM).map((o) => o.farm_id)).size;
const KEY = "outbreak-reports";
export const loadLocal = (): Rep[] => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } };
export const saveLocal = (r: Rep) => { try { localStorage.setItem(KEY, JSON.stringify([r, ...loadLocal()].slice(0, 100))); } catch {} };
// Server-side store for the /api/v1 compatibility API (in memory: resets on restart, not shared across serverless instances)
const g = globalThis as unknown as { __reps?: Rep[] };
export const serverStore = (): Rep[] => (g.__reps ??= []);
