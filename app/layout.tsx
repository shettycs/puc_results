import type { Metadata } from "next";
import { Bricolage_Grotesque, Inter, Noto_Serif_Kannada } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-bricolage",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const kannada = Noto_Serif_Kannada({
  subsets: ["kannada"],
  weight: ["500", "600", "700"],
  variable: "--font-kannada",
});

export const metadata: Metadata = {
  title: "Karnataka PUE Results · ಫಲಿತಾಂಶ",
  description: "Check your Karnataka 2nd PUC result securely with mobile OTP.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${inter.variable} ${kannada.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
