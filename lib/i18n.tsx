"use client";
import { createContext, useContext, useEffect, useState, ReactNode } from "react";
export type B = [string, string];
type L = "bn" | "en";
const Ctx = createContext<{ l: L; setL: (l: L) => void }>({ l: "en", setL: () => {} });
export const LangProvider = ({ children }: { children: ReactNode }) => {
  const [l, set] = useState<L>("en");
  useEffect(() => { try { const s = localStorage.getItem("lang"); if (s === "en" || s === "bn") set(s); } catch {} }, []);
  const setL = (x: L) => { set(x); try { localStorage.setItem("lang", x); } catch {} document.documentElement.lang = x; };
  return <Ctx.Provider value={{ l, setL }}>{children}</Ctx.Provider>;
};
export const useLang = () => {
  const { l, setL } = useContext(Ctx);
  return { l, setL, tx: (a: readonly string[]) => (l === "bn" ? a[0] : a[1] ?? a[0]) };
};
