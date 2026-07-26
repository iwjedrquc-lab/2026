import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "會議成本計時器 | Meeting Cost Timer",
  description: "即時看見這場會議正在燒多少錢 — PM Mayors",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant">
      <body className="grid-bg min-h-screen">{children}</body>
    </html>
  );
}
