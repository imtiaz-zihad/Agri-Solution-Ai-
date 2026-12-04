import Module from "@/components/Module";
import { mods } from "@/lib/modules";
export default function P() { return <Module m={mods.find((x) => x.slug === "marketplace")!} />; }
