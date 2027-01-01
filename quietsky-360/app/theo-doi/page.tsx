import type { Metadata } from "next";
import { Suspense } from "react";
import TrangTheoDoi from "@/components/TrangTheoDoi";

export const metadata: Metadata = { title: "Theo dõi" };

export default function Page() {
  return (
    <Suspense fallback={<p>Đang tải...</p>}>
      <TrangTheoDoi />
    </Suspense>
  );
}
