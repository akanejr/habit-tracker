import type { Metadata } from "next";
import "./globals.css";
import "./refinements.css";
import "./today-progress.css";
export const metadata: Metadata = { title: "Bloom — Habit Tracker", description: "A little better, every day. Build the habits that feel good." };
export default function RootLayout({ children }: { children: React.ReactNode }) { return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" /><link href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,300;1,9..144,400&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" /></head><body>{children}</body></html>; }
