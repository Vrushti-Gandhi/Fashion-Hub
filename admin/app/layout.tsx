import type { Metadata } from "next";
import "./globals.css";
import RootAdminShell from "@/components/layout/AdminShell";

export const metadata: Metadata = {
  title: "Fashion Hub Admin",
  description: "Fashion Hub E-Commerce Admin Panel",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <RootAdminShell>{children}</RootAdminShell>
      </body>
    </html>
  );
}
