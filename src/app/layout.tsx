import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "Blackjack - Premium Casino",
  description: "Production-quality Blackjack game",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-gradient-felt-theme font-sans">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
