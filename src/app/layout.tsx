import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from 'sonner'
import ClientProviders from './client-providers'
import { UserProvider } from '@auth0/nextjs-auth0/client'

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Lief Shift Tracker",
  description: "Healthcare workforce management platform",
  manifest: '/manifest.json',
  themeColor: '#1890ff',
  viewport: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no',
  icons: {
    icon: '/icons/icon-192x192.png',
    apple: '/icons/icon-192x192.png',
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Lief Shift Tracker',
  },
  openGraph: {
    title: 'Lief Shift Tracker',
    description: 'Healthcare workforce management platform',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <UserProvider>
          <ClientProviders>
            {children}
          </ClientProviders>
        </UserProvider>
        <Toaster />
      </body>
    </html>
  );
}
