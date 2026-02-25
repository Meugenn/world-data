import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Sidebar } from "@/components/Sidebar";
import { TabNavigation } from "@/components/TabNavigation";

const jetbrains = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Unified Data Dashboard",
  description: "Global data visualization dashboard with regional insights",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${jetbrains.variable} antialiased`}>
        <Sidebar />
        <main className="main-content">
          <TabNavigation />
          {children}
        </main>
      </body>
    </html>
  );
}
