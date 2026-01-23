import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { NotificationsProvider } from "@/contexts/NotificationsContext";
import NotificationToast from "@/components/ui/NotificationToast";
import { AdvisorFAB } from "@/features/advisor/components/AdvisorFAB";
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
  title: "ChatCenter | Your AI Companion",
  description: "Private, uncensored AI coaching and companionship. 24/7 availability.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "ChatCenter",
  },
  formatDetection: {
    telephone: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="theme-dark-red">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <ThemeProvider>
          <NotificationsProvider>
            <div className="pb-20">
              {children}
            </div>
            <NotificationToast />
            <AdvisorFAB />
          </NotificationsProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}

