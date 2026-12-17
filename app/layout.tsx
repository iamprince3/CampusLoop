import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CampusLoop | Your student workspace",
  description: "One place for your campus life, projects, events, and opportunities.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full">{children}</body>
    </html>
  );
}
