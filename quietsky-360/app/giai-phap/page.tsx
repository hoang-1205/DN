import type { Metadata } from "next";
import { Suspense } from "react";
import TrangGiaiPhap from "@/components/TrangGiaiPhap";

export const metadata: Metadata = { title: "Giải pháp" };

export default function Page() {
  return (
    <Suspense fallback={<p>Đang tải...</p>}>
      <TrangGiaiPhap />
    </Suspense>
  );
}
