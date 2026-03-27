import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LoyalOS - Web-Based Operating System",
  description: "A modern web-based operating system experience built with Next.js, featuring desktop apps, file management, and more.",
  keywords: ["LoyalOS", "Next.js", "TypeScript", "Tailwind CSS", "shadcn/ui", "Web OS", "React"],
  authors: [{ name: "LoyalOS Team" }],
  icons: {
    icon: "/logo.svg",
  },
  openGraph: {
    title: "LoyalOS",
    description: "Web-based operating system experience",
    url: "https://loyalos.app",
    siteName: "LoyalOS",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "LoyalOS",
    description: "Web-based operating system experience",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
