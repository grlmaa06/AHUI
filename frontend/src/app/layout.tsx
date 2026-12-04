import type { Metadata } from "next";
import { Toaster } from "sonner";
import "./globals.css";

export const metadata: Metadata = {
  title: "AHUI — Таны ахуйн ухаалаг туслах",
  description: "AI-powered household management",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="mn">
      <body>
        {children}
        <Toaster
          position="top-center"
          richColors
        />
      </body>
    </html>
  );
}