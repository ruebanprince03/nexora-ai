import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = { title: "NEXORA AI — One space. Infinite possibilities.", description: "A thoughtful home for the AI tools you use every day." };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
