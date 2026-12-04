import type { B } from "@/lib/i18n";
export type Tab = [string, B];
export type Section = { id: string; href: string; label: B; icon: string; tabs?: Tab[] };
export const sections: Section[] = [
  { id: "home", href: "/", label: ["হোম", "Home"], icon: "home" },
  { id: "protect", href: "/protect", label: ["রোগ ও ফসল সুরক্ষা", "Disease & protection"], icon: "leaf", tabs: [
    ["/protect/detect", ["রোগ চিনুন", "Identify disease"]], ["/protect/map", ["রোগের মানচিত্র", "Disease map"]], ["/protect/library", ["রোগ ও প্রতিকার", "Disease library"]],
    ["/protect/inputs", ["ইনপুট যাচাই", "Input check"]], ["/protect/rescue", ["ফসল রক্ষা", "Harvest rescue"]] ] },
  { id: "field", href: "/field", label: ["মাঠ, আবহাওয়া ও পানি", "Field, weather & water"], icon: "field", tabs: [
    ["/field/profit", ["লাভ-ক্ষতি", "Profit & loss"]], ["/field/weather", ["আবহাওয়া", "Weather"]], ["/field/irrigation", ["সেচ", "Irrigation"]],
    ["/field/soil", ["মাটি ও সার", "Soil & fertilizer"]], ["/field/farm", ["আমার খামার", "My farm"]], ["/field/waste", ["কৃষি বর্জ্য", "Farm waste"]] ] },
  { id: "machines", href: "/machines", label: ["মেশিন বুকিং", "Machine booking"], icon: "tractor" },
  { id: "market", href: "/market", label: ["কৃষি বাজার", "Market"], icon: "market", tabs: [
    ["/market/prices", ["বাজারদর", "Prices"]], ["/market/signal", ["ক্রপসিগন্যাল", "CropSignal"]], ["/market/shop", ["কেনা-বেচা", "Marketplace"]] ] },
  { id: "money", href: "/money", label: ["ঋণ, ব্যবসা ও বিশ্লেষণ", "Loans & analysis"], icon: "money", tabs: [
    ["/money/loans", ["ঋণ", "Loans"]], ["/money/schemes", ["সরকারি সুবিধা", "Govt support"]], ["/money/banks", ["ব্যাংক", "Banks"]], ["/money/analysis", ["খামার বিশ্লেষণ", "Farm analysis"]] ] },
  { id: "community", href: "/community", label: ["কমিউনিটি ও এনজিও", "Community & NGO"], icon: "community", tabs: [
    ["/community/programs", ["সেবা ও প্রশিক্ষণ", "Programs"]], ["/community/ngo", ["এনজিও ও গ্রুপ", "NGO & groups"]] ] },
  { id: "help", href: "/help", label: ["সহায়তা ও যোগাযোগ", "Help & contact"], icon: "help", tabs: [
    ["/help/agent", ["কৃষি সহকারী", "Agent desk"]], ["/help/ussd", ["USSD / এসএমএস", "USSD"]], ["/help/contact", ["যোগাযোগ", "Contact"]] ] },
];
