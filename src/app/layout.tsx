import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
});

export const metadata: Metadata = {
  title: "Asisten Korektor Laporan PKL | Gemini AI + Pembaca .docx",
  description:
    "Aplikasi korektor otomatis laporan Praktik Kerja Lapangan (PKL) berbasis EYD V, gaya bahasa akademik, dan konsistensi bab menggunakan Google Gemini API dan mammoth.js.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={plusJakarta.variable}>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
