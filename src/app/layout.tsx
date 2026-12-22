import type { Metadata, Viewport } from "next";
import {
  Big_Shoulders,
  Big_Shoulders_Stencil,
  Geist,
  Geist_Mono,
} from "next/font/google";
import { Providers } from "@/components/Providers";
import { VercelAnalytics } from "@/components/VercelAnalytics";
import { MAX_PLAYERS, MIN_PLAYERS } from "@/lib/game-rules";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const bigShoulders = Big_Shoulders({
  variable: "--font-big-shoulders",
  subsets: ["latin"],
  axes: ["opsz"],
  // Fallback metrics are hand-written in globals.css.
  adjustFontFallback: false,
});

const bigShouldersStencil = Big_Shoulders_Stencil({
  variable: "--font-big-shoulders-stencil",
  subsets: ["latin"],
  axes: ["opsz"],
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Spyfall - Free Multiplayer Party Game",
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  category: "game",
  keywords: [
    "spyfall",
    "spyfall online",
    "play spyfall online",
    "party game",
    "social deduction",
    "online party game",
    "multiplayer browser game",
    "spy game",
  ],
  authors: [{ name: SITE_NAME }],
  creator: SITE_NAME,
  // Pages should not define `openGraph` themselves, as that would replace all of
  // this. Social titles and descriptions already come from each page's own.
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: SITE_NAME,
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Spyfall Online - a free multiplayer social deduction game",
      },
    ],
  },
  twitter: { card: "summary_large_image" },
  verification: {
    google: "ivXP4BMnsO5q10Rcb1-RDmAgpQmwBQR-d4ckfFDQB9c",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0d14",
  colorScheme: "dark",
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": ["VideoGame", "WebApplication"],
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "GameApplication",
  operatingSystem: "Any",
  browserRequirements: "Requires JavaScript",
  inLanguage: "en",
  genre: ["Party game", "Social deduction game"],
  numberOfPlayers: {
    "@type": "QuantitativeValue",
    minValue: MIN_PLAYERS,
    maxValue: MAX_PLAYERS,
  },
  offers: {
    "@type": "Offer",
    price: 0,
    priceCurrency: "USD",
  },
  image: `${SITE_URL}/og-image.png`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${bigShoulders.variable} ${bigShouldersStencil.variable}`}
    >
      <body className="antialiased">
        <div aria-hidden="true" className="app-backdrop" />
        <Providers>{children}</Providers>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <VercelAnalytics />
      </body>
    </html>
  );
}
