import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter, Inter_Tight } from "next/font/google";
import { IconProvider } from "@/components/ui/icon-provider";
import { Toaster } from "@/components/ui/toast";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  weight: ["400", "500", "600"],
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-card-inter",
  weight: ["400", "600"],
  subsets: ["latin"],
});

const interTight = Inter_Tight({
  variable: "--font-card-inter-tight",
  weight: ["600"],
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cardis",
  description: "Business card generator",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${inter.variable} ${interTight.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-canvas text-text">
        <IconProvider>
          <TooltipProvider>
            {children}
            <Toaster />
          </TooltipProvider>
        </IconProvider>
      </body>
    </html>
  );
}
