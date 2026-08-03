import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ReQR",
  description: "Create custom QR codes with unique styles and branding.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#fafafa] text-gray-900">{children}</body>
    </html>
  );
}
