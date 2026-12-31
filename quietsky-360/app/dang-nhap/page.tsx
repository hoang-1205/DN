import type { Metadata } from "next";
import { Suspense } from "react";
import TrangDangNhap from "@/components/TrangDangNhap";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function Page() {
  return (
    <Suspense fallback={<p>Đang tải...</p>}>
      <TrangDangNhap />
    </Suspense>
  );
}
