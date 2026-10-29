import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/vazirmatn';
import './globals.css';
export const metadata: Metadata = { title: 'واژه | هر کلمه، یک کشف', description: 'بازی کلمات فارسی', manifest: '/manifest.webmanifest' };
export const viewport: Viewport = { themeColor: '#101113', width: 'device-width', initialScale: 1 };
export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) { return <html lang="fa" dir="rtl"><body>{children}</body></html>; }