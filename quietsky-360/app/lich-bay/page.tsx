import type { Metadata } from "next";
import { Suspense } from "react";
import TrangLichBay from "@/components/TrangLichBay";

export const metadata: Metadata = { title: "Lịch bay" };

export default function Page() {
  return (
    <Suspense fallback={<p>Đang tải...</p>}>
      <TrangLichBay />
    </Suspense>
  );
}
