"use client";

import { useState } from "react";
import { compareVerification } from "@/lib/cach-am";
import BieuDoCot from "./BieuDoCot";
import f from "./Form.module.scss";
import ThuocDo from "./ThuocDo";
import g from "./TrangGiaiPhap.module.scss";
import s from "./Trang.module.scss";

interface Props {
  ngoai: number;
  trong: number;
  duTinh: number;
}

type Khoa = "ngoaiTruoc" | "trongTruoc" | "ngoaiSau" | "trongSau";
const O: { khoa: Khoa; ten: string }[] = [
  { khoa: "ngoaiTruoc", ten: "Ngoài nhà, trước sửa" },
  { khoa: "trongTruoc", ten: "Trong nhà, trước sửa" },
  { khoa: "ngoaiSau", ten: "Ngoài nhà, sau sửa" },
  { khoa: "trongSau", ten: "Trong nhà, sau sửa" },
];
const so = (v: number) => v.toLocaleString("vi-VN", { maximumFractionDigits: 1 });

export default function QuietVerify({ ngoai, trong, duTinh }: Props) {
  // Kịch bản mẫu: giả sử thực tế chỉ đạt 80% mức dự tính
  const [nhap, setNhap] = useState<Record<Khoa, string>>({
    ngoaiTruoc: String(ngoai),
    trongTruoc: trong.toFixed(1),
    ngoaiSau: String(ngoai),
    trongSau: Math.max(0,trong - duTinh * 0.8).toFixed(1),
  });
  const [daSua,setDaSua]=useState(false);
  const du = Object.values(nhap).every((v) => v !== "" && Number.isFinite(Number(v)) && Number(v)>=0 && Number(v)<=140);
  const kq = du
    ? compareVerification(
        { ngoai: Number(nhap.ngoaiTruoc), trong: Number(nhap.trongTruoc) },
        { ngoai: Number(nhap.ngoaiSau), trong: Number(nhap.trongSau) },
        duTinh,
        daSua?"nhap-tay":"mo-phong",
      )
    : null;

  return (
    <section className={s.trang__khung}>
      <h2>Sửa xong có đỡ ồn thật không?</h2>
      <p>Đo tiếng ồn trong và ngoài nhà, trước và sau khi sửa, rồi so với nhau. Bên dưới là ví dụ mẫu, <strong>chưa phải kết quả đo thật</strong>.</p>
      <p>{daSua?'Số nhập tay, chưa xác minh phép đo.':'Kịch bản minh họa độc lập: giả sử đạt 80% dự tính, không phải kết quả thực tế.'}</p>
      <div className={s["trang__hai-cot"]}>
        <div>
          {kq && (
            <div className={g["giai-phap__hai-nha"]}>
              <div><p>Trong nhà lúc chưa sửa <strong>{so(Number(nhap.trongTruoc))} dBA</strong></p><ThuocDo db={Number(nhap.trongTruoc)} /></div>
              <div><p>Trong nhà sau khi sửa <strong>{so(Number(nhap.trongSau))} dBA</strong></p><ThuocDo db={Number(nhap.trongSau)} /></div>
            </div>
          )}
          {kq ? (
            <p aria-live="polite">
              {kq.caiThien > 0
                ? <>Nhà chặn tiếng ồn tốt hơn <strong>{so(kq.caiThien)} dB</strong>.</>
                : kq.caiThien < 0 ? <>Nhà chặn tiếng ồn <strong>kém đi {so(-kq.caiThien)} dB</strong>, nên kiểm tra lại chỗ đã sửa.</>
                : <>Nhà <strong>chưa đỡ ồn hơn</strong> so với lúc đầu.</>}{" "}
              Dự tính ở bước 3 là {so(duTinh)} dB, lệch {so(kq.doLech)} dB.
            </p>
          ) : (
            <p className={f.form__loi} role="alert">Nhập đủ 4 mức ồn bằng số.</p>
          )}
          <h2>Tự nhập số của bạn (dBA)</h2>
          <div className={g["giai-phap__bon-o"]}>
            {O.map((o) => (
              <label key={o.khoa} className={f.form__o}>
                {o.ten}
                <input className={f.form__nhap} type="number" inputMode="decimal" value={nhap[o.khoa]}
                  min={0} max={140} onChange={(e) => {setDaSua(true);setNhap({ ...nhap, [o.khoa]: e.target.value });}} />
              </label>
            ))}
          </div>
        </div>
        {kq && (
          <BieuDoCot
            ten="Nhà chặn được bao nhiêu tiếng ồn (dB)"
            duLieu={[
              { nhan: "Trước", giaTri: Math.max(0, kq.dTruoc) },
              { nhan: "Sau", giaTri: Math.max(0, kq.dSau) },
              { nhan: "Dự tính", giaTri: Math.max(0, kq.dTruoc + duTinh) },
            ]}
            donVi="dB"
            soLe={1}
            to
          />
        )}
      </div>
    </section>
  );
}
