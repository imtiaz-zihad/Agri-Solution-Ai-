import { kb } from "@/lib/kb";
import { alerts, seed } from "@/lib/outbreak";
const CROPS = [["ধান", "Rice"], ["টমেটো", "Tomato"], ["আলু", "Potato"], ["ভুট্টা", "Maize"], ["বেগুন", "Brinjal (eggplant)"]];
export function ussd(text: string): string {
  const p = text.split("*").filter(Boolean);
  if (!p.length) return "CON Agri Solution AI\n1. রোগ জানুন\n2. এলাকার সতর্কতা\n3. কৃষি অফিসার";
  if (p[0] === "2") return `END গত ১৪ দিনে ${alerts(seed()).length}টি মহামারী সতর্কতা আছে। বিস্তারিত অ্যাপে দেখুন।`;
  if (p[0] === "3") return "END আপনার উপজেলা কৃষি অফিসে যোগাযোগ করুন। কৃষক কল সেন্টার: ১৬১২৩";
  if (p[0] !== "1") return "END ভুল অপশন।";
  if (p.length === 1) return "CON ফসল বাছাই করুন\n" + CROPS.map((c, i) => `${i + 1}. ${c[0]}`).join("\n");
  const ci = Number(p[1]);
  if (!(ci >= 1 && ci <= CROPS.length)) return "END ভুল অপশন।";
  const ds = kb.filter((d) => d.crop.en === CROPS[ci - 1][1] && d.id !== "healthy");
  if (p.length === 2) return "CON সমস্যা বাছাই করুন\n" + ds.map((d, i) => `${i + 1}. ${d.name.bn}`).join("\n");
  const di = Number(p[2]);
  if (!(di >= 1 && di <= ds.length)) return "END ভুল অপশন।";
  const d = ds[di - 1];
  return `END ${d.name.bn}\nজৈব: ${d.organic.bn.split("।")[0]}।\nরাসায়নিকের আগে কৃষি অফিসারের পরামর্শ নিন।`;
}
