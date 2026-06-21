import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Calo Search",
  description: "Tìm tên thực đơn và tra định lượng Kcal từ file Excel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
