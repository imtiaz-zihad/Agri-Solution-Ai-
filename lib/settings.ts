"use client";
import { useEffect, useState } from "react";
const KEY = "settings-v1";
export function useSettings() {
  const [s, set] = useState({ district: "Dhaka" });
  useEffect(() => { try { const v = JSON.parse(localStorage.getItem(KEY) || "{}"); if (v.district) set(v); } catch {} }, []);
  const save = (n: { district: string }) => { set(n); try { localStorage.setItem(KEY, JSON.stringify(n)); } catch {} };
  return { s, save };
}
