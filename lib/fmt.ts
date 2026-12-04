export const nf = (n: number, l: string) => n.toLocaleString(l === "bn" ? "bn-BD" : "en-US");
export const tk = (n: number, l: string) => (n < 0 ? "−" : "") + "৳" + nf(Math.abs(Math.round(n / 100) * 100), l);
