import type { Metadata } from "next";
import { Noto_Serif_JP } from "next/font/google";
import type { ReactNode } from "react";
import { AuthProvider } from "@/providers/AuthProvider";
import { SITE } from "@/config/site";
import "./globals.css";

const serif = Noto_Serif_JP({
  subsets: ["latin"],
  weight: ["400", "600", "700"],
  variable: "--font-jp-serif",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: SITE.name,
  description: SITE.tagline,
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={serif.variable}>
      <body className="font-serif">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
