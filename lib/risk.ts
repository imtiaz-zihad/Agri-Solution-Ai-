export const places = [
  { name: "Dhaka", lat: 23.81, lng: 90.41 }, { name: "Gazipur", lat: 24.0, lng: 90.42 }, { name: "Mymensingh", lat: 24.75, lng: 90.4 },
  { name: "Sylhet", lat: 24.9, lng: 91.87 }, { name: "Sunamganj", lat: 25.07, lng: 91.4 }, { name: "Chattogram", lat: 22.36, lng: 91.78 },
  { name: "Cox's Bazar", lat: 21.43, lng: 92.01 }, { name: "Cumilla", lat: 23.46, lng: 91.18 }, { name: "Rajshahi", lat: 24.37, lng: 88.6 },
  { name: "Bogura", lat: 24.85, lng: 89.37 }, { name: "Rangpur", lat: 25.75, lng: 89.25 }, { name: "Dinajpur", lat: 25.63, lng: 88.64 },
  { name: "Khulna", lat: 22.82, lng: 89.55 }, { name: "Jashore", lat: 23.17, lng: 89.21 }, { name: "Barishal", lat: 22.7, lng: 90.37 }, { name: "Faridpur", lat: 23.61, lng: 89.84 },
];
export const levels = [["Low", "#43A66A"], ["Medium", "#B9DB78"], ["High", "#D99B45"], ["Severe", "#B4442F"]] as const;
// SAMPLE data until farmer reports and detections feed the map
export const data: Record<string, { disease: string; lv: number[] }> = {
  Rice: { disease: "Blast", lv: [1, 1, 1, 2, 3, 1, 1, 1, 2, 3, 2, 2, 2, 2, 1, 1] },
  Potato: { disease: "Late blight", lv: [1, 1, 2, 1, 1, 1, 0, 1, 3, 3, 3, 2, 0, 0, 0, 1] },
  Tomato: { disease: "Leaf curl", lv: [2, 2, 1, 1, 0, 1, 1, 1, 1, 2, 1, 1, 1, 2, 1, 1] },
};
export const crops = Object.keys(data);
export const rainLevel = (mm: number) => (mm < 30 ? 0 : mm < 80 ? 1 : mm < 150 ? 2 : 3);
