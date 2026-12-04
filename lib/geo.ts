import d from "./data/districts.json";
export const places = (d as unknown as [string, string, number, number, number][]).map((r) => ({ bn: r[0], name: r[1], lat: r[2], lng: r[3] }));
