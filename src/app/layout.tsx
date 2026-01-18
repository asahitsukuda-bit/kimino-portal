import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google"; // Keep Geist, it's nice.
import "./globals.css";
import "./print.css";
import Navbar from "@/components/Navbar";
import { Providers } from "./providers";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Kimino School Manager",
  description: "Comprehensive management system for Kimino School",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <Providers>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />
            <main className="container page-transition" style={{ flex: 1, paddingBottom: '3rem' }}>
              {children}
            </main>
            <footer style={{ textAlign: 'center', padding: '1rem', color: 'var(--secondary)', fontSize: '0.8rem' }}>
              &copy; 2026 Kimino School. All rights reserved.
            </footer>
          </div>
        </Providers>
      </body>
    </html>
  );
}
