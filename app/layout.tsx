
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Casa Living × Reboot AI Commerce",
  description: "AI-powered conversational shopping for Casa Living.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
