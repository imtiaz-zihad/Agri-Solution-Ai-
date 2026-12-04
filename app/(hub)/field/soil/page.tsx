import Module from "@/components/Module";
import SoilAdvisor from "@/components/SoilAdvisor";
import { mods } from "@/lib/modules";
export default function P() { return <><SoilAdvisor /><Module m={mods.find((x) => x.slug === "soil")!} /></>; }
