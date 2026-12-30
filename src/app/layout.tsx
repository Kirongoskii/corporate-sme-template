import type { Metadata } from "next";
import { Newsreader, Source_Sans_3 } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-source-sans",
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
    <html lang="en" className={`${newsreader.variable} ${sourceSans.variable}`}>
      <body className="min-h-screen bg-[#F6F3EC] text-[#17201C] antialiased selection:bg-[#1E3A34] selection:text-[#F6F3EC]">
        {children}
      </body>
    </html>
  );
}
