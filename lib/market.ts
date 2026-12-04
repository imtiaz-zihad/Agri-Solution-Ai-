// SAMPLE market data for the prototype. Replace with DAM/market feeds later.
export type Crop = { name: string; demand: number; price: number; prev: number; cost: number; supply: number; fc: number[]; buyers: [string, string, string][] };
export const crops: Crop[] = [
  { name: "Potato", demand: 58, price: 28, prev: 31, cost: 19, supply: 128, fc: [55, 50, 57], buyers: [["Wholesaler", "Medium", "Cold-storage buyers, Bogura"], ["Retailer", "Low", "Dhaka markets are well stocked"]] },
  { name: "Tomato", demand: 74, price: 45, prev: 40, cost: 22, supply: 96, fc: [72, 66, 60], buyers: [["Wholesaler", "High", "Dhaka and Chattogram"], ["Restaurant", "Medium", "Steady weekly orders"]] },
  { name: "Brinjal", demand: 81, price: 38, prev: 33, cost: 18, supply: 72, fc: [80, 76, 70], buyers: [["Retailer", "High", "Dhaka neighbourhood markets"], ["Wholesaler", "High", "Short supply this month"]] },
  { name: "Chilli", demand: 69, price: 120, prev: 128, cost: 70, supply: 88, fc: [70, 74, 78], buyers: [["Wholesaler", "Medium", "Spice processors"], ["Restaurant", "Medium", "Bulk dry chilli"]] },
  { name: "Onion", demand: 77, price: 62, prev: 55, cost: 38, supply: 84, fc: [78, 80, 74], buyers: [["Wholesaler", "High", "Import-substitute demand"], ["Retailer", "High", "Prices rising"]] },
  { name: "Paddy (Boro)", demand: 64, price: 30, prev: 30, cost: 24, supply: 105, fc: [60, 58, 62], buyers: [["Rice mill", "Medium", "Seasonal purchase after harvest"], ["Wholesaler", "Medium", "Govt procurement window"]] },
];
export const markets = [
  { name: "Bogura", km: 15, m: 0.92 }, { name: "Rajshahi", km: 110, m: 0.98 }, { name: "Dhaka", km: 190, m: 1.12 }, { name: "Chattogram", km: 380, m: 1.18 },
];
export const TRANSPORT_PER_KG_KM = 0.03;
export const margin = (c: Crop) => Math.round(((c.price - c.cost) / c.cost) * 100);
export const score = (c: Crop) => Math.round(c.demand + margin(c) / 2 - Math.max(0, c.supply - 100));
export const bestMarket = (c: Crop) => markets.map((m) => ({ ...m, net: +(c.price * m.m - m.km * TRANSPORT_PER_KG_KM).toFixed(1), gross: +(c.price * m.m).toFixed(1) })).sort((a, b) => b.net - a.net);
