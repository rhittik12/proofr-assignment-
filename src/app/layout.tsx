import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "Updraft — find your next startup conversation", template: "%s · Updraft" },
  description: "Explore Indian startups, understand founder fit, and write grounded, thoughtful outreach.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth"><body>{children}</body></html>;
}
