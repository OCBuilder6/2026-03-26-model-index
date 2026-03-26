import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ModelIndex — AI Model Intelligence Platform",
  description: "Compare, benchmark, and select the right AI model for your team. Real-time pricing, capabilities, and performance data across all major providers.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
