import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Serif, JetBrains_Mono, Geist, Caveat } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { cn } from "@/lib/utils";
import { SmoothScroll } from "@/components/effects/SmoothScroll";

const geist = Geist({subsets:['latin'],variable:'--font-sans'});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrumentSerif = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  style: ["italic"],
  variable: "--font-instrument",
  display: "swap",
});

const generalSans = localFont({
  src: [
    { path: "./fonts/general-sans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/general-sans-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/general-sans-600.woff2", weight: "600", style: "normal" },
    { path: "./fonts/general-sans-700.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-hero",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Athul R Mohan",
  description: "ML, systems, and the projects in between.",
  keywords: [
    "Athul R Mohan",
    "AI",
    "machine learning",
    "deep learning",
    "portfolio",
  ],
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

// The page is prerendered with daytime colours. After dark this marks it before the first
// paint, so night visitors never see a white flash. A choice made with the dark mode button
// wins over the clock. Hours match isDayTextDark, the key matches MODE_KEY.
const NIGHT_START =
  "(function(){var d=new Date(),h=d.getHours()+d.getMinutes()/60,m;try{m=localStorage.getItem('sky-mode')}catch(e){}if(m==='dark'||(m!=='light'&&(h<5.64||h>=18.75)))document.documentElement.dataset.skyStart='night'})()";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn(inter.variable, instrumentSerif.variable, generalSans.variable, jetbrainsMono.variable, caveat.variable, "font-sans", geist.variable)}
    >
      <body className="min-h-screen">
        <script dangerouslySetInnerHTML={{ __html: NIGHT_START }} />
        <SmoothScroll />
        <div className="fixed inset-0 pointer-events-none z-0">
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] opacity-[0.04]"
            style={{
              background:
                "radial-gradient(ellipse, rgba(232,168,124,0.8) 0%, transparent 70%)",
            }}
          />
        </div>
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
