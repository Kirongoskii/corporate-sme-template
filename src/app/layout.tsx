import type { Metadata } from "next";
import {
  Instrument_Serif,
  Plus_Jakarta_Sans,
  JetBrains_Mono,
} from "next/font/google";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Meridian East Africa | Corporate Advisory, Regulatory Strategy & AI Operations",
  description:
    "Nairobi-based corporate advisory, KRA/EAC regulatory strategy, capital structuring, and digital workflow transformation for East African SMEs and enterprise groups.",
  keywords: [
    "Nairobi corporate advisory",
    "Kenya SME consultancy",
    "KRA eTIMS tax compliance",
    "EAC regional expansion",
    "East Africa supply chain advisory",
    "AI business workflows Kenya",
  ],
  openGraph: {
    title: "Meridian East Africa — Corporate Advisory & Digital Operations",
    description:
      "Independent strategic advisory, regulatory architecture, and AI operations for East African enterprise. Delta Corner, Westlands, Nairobi.",
    type: "website",
    locale: "en_KE",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSerif.variable} ${plusJakarta.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#F8F7F4] text-[#111827] antialiased selection:bg-[#1B4332] selection:text-[#F8F7F4]">
        {children}
      </body>
    </html>
  );
}
