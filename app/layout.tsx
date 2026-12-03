import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ToastProvider } from "@/components/ToastProvider";

export const metadata: Metadata = {
  title: "CareerPilot AI — Your Future, Engineered",
  description:
    "Adaptive AI Career Operating System for Indian students. From career confusion to career clarity with Career DNA, adaptive roadmaps, skill-gap intelligence, and a personal AI career agent.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-[#F8FAFC] text-slate-900 antialiased transition-colors duration-200 dark:bg-[#090E1A] dark:text-[#F8FAFC]">
        <ThemeProvider>
          <ToastProvider>{children}</ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
