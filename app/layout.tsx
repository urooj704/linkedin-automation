import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pulse — AI LinkedIn Growth on Autopilot",
  description:
    "Pulse connects to your LinkedIn, crafts viral-worthy posts in your authentic voice, and publishes them on the perfect schedule — so your audience grows while you build.",
  keywords: [
    "LinkedIn automation",
    "AI content",
    "LinkedIn growth",
    "personal branding",
    "AI ghostwriter",
    "social media automation",
  ],
  authors: [{ name: "Pulse" }],
  openGraph: {
    title: "Pulse — AI LinkedIn Growth on Autopilot",
    description:
      "Connect LinkedIn. Train your AI voice. Publish high-performing posts on autopilot.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Pulse — AI LinkedIn Growth on Autopilot",
    description:
      "Connect LinkedIn. Train your AI voice. Publish high-performing posts on autopilot.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >

      <body className="min-h-full flex flex-col bg-background text-foreground selection:bg-emerald-500/40">
        {children}
      </body>
    </html>
  );
}
