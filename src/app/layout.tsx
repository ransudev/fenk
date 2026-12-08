import type { Metadata, Viewport } from "next";
import { Instrument_Serif, JetBrains_Mono, Manrope, Pinyon_Script, Unbounded, VT323 } from "next/font/google";
import { site } from "@/content/site";
import "./globals.css";

// Wide, inflated display face for the big chrome lettering.
const display = Unbounded({ variable: "--font-display", subsets: ["latin"], weight: ["400", "700", "900"] });
// Clean, readable body text.
const body = Manrope({ variable: "--font-body", subsets: ["latin"], weight: ["400", "500", "700", "800"] });
// Editorial italic accent.
const editorial = Instrument_Serif({ variable: "--font-editorial", subsets: ["latin"], weight: "400", style: ["normal", "italic"] });
// Small digital labels.
const code = JetBrains_Mono({ variable: "--font-code", subsets: ["latin"], weight: ["400", "700", "800"] });
// LCD readouts (hit counter, tickers).
const lcd = VT323({ variable: "--font-lcd", subsets: ["latin"], weight: "400" });
// Script flourishes.
const script = Pinyon_Script({ variable: "--font-script", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  title: `${site.name} — ${site.cardTitle}.exe`,
  description: "A computer science student's digital playground: projects, skills, and a lot of liquid chrome.",
};

export const viewport: Viewport = {
  themeColor: "#1a0614",
  viewportFit: "cover",
};

// Decide before first paint whether the intro plays, so the page never flashes underneath it.
const introScript = `try{var s=sessionStorage.getItem('intro-seen'),r=matchMedia('(prefers-reduced-motion: reduce)').matches;document.documentElement.dataset.intro=(s||r)?'skip':'playing';if(matchMedia('(pointer: coarse)').matches)document.documentElement.setAttribute('data-touch','')}catch(e){document.documentElement.dataset.intro='skip'}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} ${editorial.variable} ${code.variable} ${lcd.variable} ${script.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: introScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
