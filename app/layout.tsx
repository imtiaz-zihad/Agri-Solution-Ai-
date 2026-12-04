import "./globals.css";
import { LangProvider } from "@/lib/i18n";
import Shell from "@/components/Shell";
import SW from "@/components/SW";
export const metadata = { title: "Agri Solution AI", description: "AI-powered agriculture platform for Bangladeshi farmers", manifest: "/manifest.json" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body><LangProvider><SW /><Shell>{children}</Shell></LangProvider></body></html>);
}
