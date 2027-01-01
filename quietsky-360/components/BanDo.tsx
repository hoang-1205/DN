"use client";

import type { Circle, Map as BanDoLeaflet, Marker } from "leaflet";
import { useEffect, useRef, useState } from "react";
import { DS_TRAM, SAN_BAY } from "@/data/tram";
import { gonDb, mucHienTai, xepMuc } from "@/lib/thong-ke";
import s from "./BanDo.module.scss";
import CuaSoTram from "./CuaSoTram";

interface Props {
  gio: number;
  chon: string;
  tramMat: string; // mã các trạm mất kết nối, cách nhau dấu phẩy
  doi: (id: string) => void;
}

// Ảnh nền chụp từ OpenStreetMap, có sẵn trong web nên mất mạng vẫn thấy bản đồ
const ANH_NEN = "/ban-do-long-thanh.jpg";
const VUNG: [[number, number], [number, number]] = [[10.600039, 106.860065], [10.919955, 107.18502]];

export default function BanDo({ gio, chon, tramMat, doi }: Props) {
  const khung = useRef<HTMLDivElement>(null);
  const banDo = useRef<BanDoLeaflet | null>(null);
  const lop = useRef<Map<string, { vong: Circle; nhan: Marker }>>(new Map());
  const veDau = useRef<() => void>(() => {});
  const [san, setSan] = useState(false);
  const [dangMo, setDangMo] = useState<string | null>(null);

  // Leaflet cần window nên chỉ tải trên trình duyệt
  useEffect(() => {
    let con = true;
    let doiCo: ResizeObserver | null = null;
    const dsLop = lop.current;
    const bam = (id: string) => {
      doi(id);
      setDangMo(id);
    };
    import("leaflet").then((L) => {
      if (!con || !khung.current) return;
      const map = L.map(khung.current, {
        scrollWheelZoom: false,
        zoomSnap: 0.1,
        maxZoom: 17,
        bounceAtZoomLimits: false,
        maxBounds: VUNG,
        maxBoundsViscosity: 1,
      });
      const cacKhu = L.latLngBounds(DS_TRAM.map((t) => t.viTri));
      // Mức nhỏ nhất: vừa đủ thấy hết các khu mà ảnh nền vẫn phủ kín khung
      const vuaKhung = () => {
        const le = map.getSize().x > 500 ? 90 : 34;
        map.setMinZoom(0);
        const muc = Math.max(map.getBoundsZoom(cacKhu, false, L.point(le * 2, 150)), map.getBoundsZoom(VUNG, true));
        map.setView(cacKhu.getCenter(), muc, { animate: false });
        map.setMinZoom(muc);
      };
      vuaKhung();
      veDau.current = vuaKhung;
      doiCo = new ResizeObserver(() => {
        map.invalidateSize({ animate: false });
        vuaKhung();
      });
      doiCo.observe(khung.current);
      map.createPane("nen").style.zIndex = "150";
      L.imageOverlay(ANH_NEN, VUNG, { pane: "nen" }).addTo(map);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      }).addTo(map);
      L.marker(SAN_BAY, {
        interactive: false,
        icon: L.divIcon({ className: "nhan-tram nhan-tram--san-bay", html: "<b>Sân bay</b>", iconSize: [84, 30], iconAnchor: [38, -14] }),
      }).addTo(map);
      DS_TRAM.forEach((t) => {
        const db = mucHienTai(t.id, gio);
        const mat = tramMat.split(",").includes(t.id);
        const vong = L.circle(t.viTri, {
          radius: 1500,
          className: `vung-on vung-on--${mat ? "mat-ket-noi" : xepMuc(db)}`,
        }).addTo(map);
        const nhan = L.marker(t.viTri, {
          title: t.ten,
          alt: t.ten,
          icon: L.divIcon({
            className: "nhan-tram",
            html: `<b>${mat ? "?" : gonDb(db)}</b><span>${t.ten}</span>`,
            iconSize: [48, 48],
            iconAnchor: [24, 15],
          }),
        }).addTo(map);
        vong.on("click", () => bam(t.id));
        nhan.on("click", () => bam(t.id));
        nhan.on("keypress", (e) => e.originalEvent.key === "Enter" && bam(t.id));
        dsLop.set(t.id, { vong, nhan });
      });
      banDo.current = map;
      setSan(true);
    });
    return () => {
      con = false;
      doiCo?.disconnect();
      setSan(false);
      banDo.current?.remove();
      banDo.current = null;
      dsLop.clear();
    };
  }, [gio, doi, tramMat]);

  useEffect(() => {
    if (!san) return;
    lop.current.forEach(({ vong, nhan }, id) => {
      vong.getElement()?.classList.toggle("vung-on--dang-chon", id === chon);
      nhan.getElement()?.classList.toggle("nhan-tram--dang-chon", id === chon);
      nhan.setZIndexOffset(id === chon ? 1000 : 0);
    });
  }, [san, chon]);

  return (
    <div className={s["ban-do"]}>
      <div className={s["ban-do__hop"]}>
        <div ref={khung} className={s["ban-do__khung"]} role="region" aria-label="Bản đồ mức ồn mô phỏng" />
        {dangMo !== chon && <button type="button" className={s["ban-do__ve-dau"]} onClick={() => veDau.current()}>Xem hết các khu</button>}
      </div>
      {dangMo === chon && <CuaSoTram tramId={dangMo} gio={gio} matKetNoi={tramMat.split(",").includes(dangMo)} dong={() => setDangMo(null)} />}
    </div>
  );
}
