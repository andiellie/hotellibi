import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist, Hanken_Grotesk } from "next/font/google";
import "@fontsource-variable/inter";
import "./globals.css";
import { LanguageProvider } from "@/lib/i18n/LanguageProvider";
import ReelPreloader from "@/components/ui/ReelPreloader";
import { SITE_URL } from "@/lib/site";

const neueHaas = localFont({
  src: [
    { path: "../public/fonts/neue-haas-grotesk-text-pro-55-roman.ttf", weight: "400", style: "normal" },
    { path: "../public/fonts/neue-haas-grotesk-text-pro-65-medium.ttf", weight: "500", style: "normal" },
    { path: "../public/fonts/neue-haas-grotesk-text-pro-75-bold.ttf", weight: "700", style: "normal" },
  ],
  variable: "--font-neue-haas",
  display: "swap",
});

// Tipografía del preloader (Figma "Reel café": Hanken Grotesk Regular)
const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-hanken",
  display: "swap",
});

// Fuente del body (Geist)
const geist = Geist({
  subsets: ["latin"],
  variable: "--font-geist",
  display: "swap",
});

// Fuente del logotipo (Days One, licencia OFL)
const daysOne = localFont({
  src: "../public/fonts/DaysOne-Regular.ttf",
  weight: "400",
  style: "normal",
  variable: "--font-days-one",
  display: "block",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "HotelliBI | Control total de tu hotel",
  description: "Inteligencia comercial para tomar mejores decisiones hoteleras.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${neueHaas.variable} ${hanken.variable} ${daysOne.variable} ${geist.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <noscript>
          <style>{`.preloader{display:none}`}</style>
        </noscript>
        <LanguageProvider>
          <ReelPreloader />
          {children}
        </LanguageProvider>
      </body>
    </html>
  );
}
