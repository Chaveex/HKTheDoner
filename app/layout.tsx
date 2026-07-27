import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "HK Snack",
  description: "Online kebab ordering",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-hk-noir text-white">{children}</body>
    </html>
  );
}
