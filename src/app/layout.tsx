import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, Caveat, DM_Mono, EB_Garamond, JetBrains_Mono, Nunito, Pinyon_Script, Playfair_Display, Silkscreen, VT323 } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"], weight: ["400", "700"] });
const mono = DM_Mono({ variable: "--font-mono", subsets: ["latin"], weight: ["400", "500"] });
const script = Pinyon_Script({ variable: "--font-script", subsets: ["latin"], weight: "400" });
const pixel = Silkscreen({ variable: "--font-pixel", subsets: ["latin"], weight: ["400", "700"] });
const hand = Caveat({ variable: "--font-hand", subsets: ["latin"] });
const rounded = Nunito({ variable: "--font-rounded", subsets: ["latin"] });
const code = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"], weight: ["400", "700", "800"] });
const bodoni = Bodoni_Moda({ variable: "--font-bodoni", subsets: ["latin"], weight: ["500", "700", "800"], style: ["normal", "italic"] });
const lcd = VT323({ variable: "--font-lcd", subsets: ["latin"], weight: "400" });
const garamond = EB_Garamond({ variable: "--font-garamond", subsets: ["latin"], style: ["normal", "italic"], weight: ["400", "600", "700"] });

export const metadata: Metadata = {
  title: `${site.name}'s Card`,
  description: "A computer science student's corner of the web: projects, skills and a little garden.",
};

export const viewport: Viewport = {
  themeColor: "#FF8CC6",
  viewportFit: "cover",
};

// Decide before first paint whether the intro plays, so the page never flashes underneath it.
const introScript = `try{var s=sessionStorage.getItem('intro-seen'),r=matchMedia('(prefers-reduced-motion: reduce)').matches;document.documentElement.dataset.intro=(s||r)?'skip':'playing';if(matchMedia('(pointer: coarse)').matches)document.documentElement.setAttribute('data-touch','')}catch(e){document.documentElement.dataset.intro='skip'}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${playfair.variable} ${mono.variable} ${script.variable} ${garamond.variable} ${pixel.variable} ${lcd.variable} ${code.variable} ${rounded.variable} ${hand.variable} ${bodoni.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
