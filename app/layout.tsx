import type { Metadata } from "next";
import { LocaleAttributes } from "@/components/locale-attributes";
import "./globals.css";

export const metadata: Metadata = {
  title: "RFY — Access Control",
  description: "Authentication, RBAC and audit trail for RFY",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className="h-full antialiased">
      <head>
        {/* Google Fonts CDN: Roboto for English, Cairo for Arabic. */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700&family=Roboto:wght@400;500;700&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col">
        <LocaleAttributes />
        {children}
      </body>
    </html>
  );
}
