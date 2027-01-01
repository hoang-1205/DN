import type { Metadata, Viewport } from "next";
import "@fontsource/nunito/vietnamese-400.css";
import "@fontsource/nunito/vietnamese-700.css";
import "@fontsource/nunito/vietnamese-800.css";
import "@fontsource/nunito/latin-400.css";
import "@fontsource/nunito/latin-700.css";
import "@fontsource/nunito/latin-800.css";
import "leaflet/dist/leaflet.css";
import "@/styles/globals.scss";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import HieuUng from "@/components/HieuUng";
import MenuDuoi from "@/components/MenuDuoi";
import NhanMoPhong from "@/components/NhanMoPhong";

export const metadata: Metadata = {
  title: { default: "QuietSky 360", template: "%s | QuietSky 360" },
  applicationName: "QuietSky 360",
  appleWebApp: { capable: true, title: "QuietSky" },
  description: "Xem mức ồn quanh sân bay Long Thành và chọn cách giảm ồn theo số tiền bạn có.",
};

export const viewport: Viewport = { themeColor: "#ffffff" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <Header />
        <NhanMoPhong />
        <main>{children}</main>
        <Footer />
        <MenuDuoi />
        <HieuUng />
      </body>
    </html>
  );
}
