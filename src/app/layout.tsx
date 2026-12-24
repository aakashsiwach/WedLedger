import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "WedLedger | Wedding finance, beautifully organized",
  description: "Manage wedding vendors, bookings, payments, expenses, and documents in one shared workspace.",
  applicationName: "WedLedger",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
