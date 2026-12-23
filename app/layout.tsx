import type { Metadata } from "next";
import localFont from "next/font/local";
import { Geist } from "next/font/google";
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
      className={`${neueHaas.variable} ${daysOne.variable} ${geist.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full flex flex-col">
        {/* Si el reel ya se vio en esta sesión, se oculta antes del primer pintado (evita el destello que se corta al recargar) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(sessionStorage.getItem('hotellibi-reel-seen')==='1')document.documentElement.classList.add('reel-seen')}catch(e){}`,
          }}
        />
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
