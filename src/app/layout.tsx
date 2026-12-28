import type { Metadata } from "next";
import {
  Plus_Jakarta_Sans,
  IBM_Plex_Sans,
} from "next/font/google";
import "./globals.css";

const instrumentSerif = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const plusJakarta = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-plus-jakarta",
  display: "swap",
});


export const metadata: Metadata = {
  title: "Corporate & regulatory advisory in Nairobi, Kenya | Meridian East Africa",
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
      "Independent corporate advisory, tax and regulatory strategy, and operations consulting for East African businesses. Delta Corner, Westlands, Nairobi.",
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
      className={`${instrumentSerif.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-screen bg-[#F9F8F5] text-[#0D0D0D] antialiased selection:bg-[#1D3E8A] selection:text-[#F9F8F5]">
        {children}
      </body>
    </html>
  );
}
