import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chi tiêu thông minh | Smart Expense",
  description: "Theo dõi thu chi và quản lý ngân sách cá nhân.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
