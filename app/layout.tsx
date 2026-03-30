import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";

import { ControlTowerShell } from "@/components/control-tower-shell";
import { KpiProvider } from "@/components/kpi-provider";
import { TooltipProvider } from "@/components/ui/tooltip";

import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Control Tower | Call Center KPI",
  description: "コールセンター KPI ダッシュボード",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ja"
      className={`dark ${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-background font-sans text-foreground">
        <TooltipProvider delay={0}>
          <KpiProvider>
            <ControlTowerShell>{children}</ControlTowerShell>
          </KpiProvider>
        </TooltipProvider>
      </body>
    </html>
  );
}
