import type { Metadata } from "next";
import { Suspense } from "react";
import TrangDangKy from "@/components/TrangDangKy";

export const metadata: Metadata = { title: "Đăng ký" };

export default function Page() {
  return (
    <Suspense fallback={<p>Đang tải...</p>}>
      <TrangDangKy />
    </Suspense>
  );
}
