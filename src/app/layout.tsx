import type { Metadata } from "next";
import "./globals.css";
import { site } from "@/lib/site";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { TabBar } from "@/components/tabbar";

export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };
export const metadata: Metadata = { title: `${site.name} - ${site.slogan}`, description: site.slogan };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>
        <Header />
        {children}
        <Footer />
        <TabBar />
      </body>
    </html>
  );
}
