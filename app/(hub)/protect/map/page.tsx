"use client";
import dynamic from "next/dynamic";
const RiskMap = dynamic(() => import("@/components/RiskMap"), { ssr: false, loading: () => <p>Loading map…</p> });
export default function MapPage() { return <RiskMap />; }
