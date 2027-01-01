import type { Metadata } from "next";
import { Suspense } from "react";
import TrangPhanAnh from "@/components/TrangPhanAnh";

export const metadata: Metadata = { title: "Phản ánh" };

export default function Page() {
  return (
    <Suspense fallback={<p>Đang tải...</p>}>
      <TrangPhanAnh />
    </Suspense>
  );
}
