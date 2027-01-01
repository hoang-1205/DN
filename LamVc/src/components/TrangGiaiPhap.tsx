"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { DS_TRAM, timTram } from "@/data/tram";
import { KICH_BAN_CHUAN, PHAN_MAC_DINH, PHUONG_AN, taoPhan, TEN_BO_PHAN, VAT_LIEU } from "@/data/vat-lieu";
import { useNguoiDung } from "@/lib/auth";
import { optimizeBudget, simulateHome, tinhGia } from "@/lib/cach-am";
import { vietNgay } from "@/lib/gio";
import { useKhuVuc } from "@/lib/khu-vuc";
import { useNgay } from "@/lib/ngay";
import { luuNha, useNhaDaLuu } from "@/lib/nha";
import { dinhDangSo, mucOnNgoaiGiaiPhap, mucOnNhatNgay } from "@/lib/thong-ke";
import type { BoPhan, HoSoNha, LoaiCongTrinh, ToHop, Nguon } from "@/types";
import DauTrang from "./DauTrang";
import f from "./Form.module.scss";
import NgoiNha from "./NgoiNha";
import QuietVerify from "./QuietVerify";
import ThuocDo from "./ThuocDo";
import s from "./Trang.module.scss";
import g from "./TrangGiaiPhap.module.scss";

const BUOC = ["Nhà của bạn", "Chỗ ồn lọt vào", "Việc nên làm", "So trước và sau"];
const BO_PHAN: BoPhan[] = ["tuong", "mai", "cua-so", "khe"];
const TIEN_NHANH = [0, 500000, 5000000, 10000000];
const TIEN_MAC_DINH = "500000";
const TU_NHAP = "tu-nhap";
const tien = (v: number) => `${Math.round(v).toLocaleString("vi-VN")}đ`;

const HOI: Record<BoPhan, string> = {
  tuong: "Tường nhà loại nào?",
  mai: "Mái nhà loại nào?",
  "cua-so": "Cửa sổ loại nào?",
  khe: "Cửa đóng lại có khít không?",
};

const MEO: Record<LoaiCongTrinh, string[]> = {
  "nha-o": [
    "Đóng cửa phía có máy bay lúc ồn, mở lại sau đó để thoáng.",
    "Chuyển giường, bàn học sang phòng xa đường bay.",
    "Cho trẻ ngủ trưa, học bài vào giờ yên (xem trang Lịch bay).",
  ],
  "truong-hoc": [
    "Xếp giờ kiểm tra vào giờ yên (xem trang Lịch bay).",
    "Đổi lớp cần yên tĩnh sang dãy phòng xa đường bay.",
    "Sửa phòng gần đường bay nhất trước, không cần làm cả trường.",
  ],
};

export default function TrangGiaiPhap() {
  const nguoiDung = useNguoiDung();
  const {home:daLuu,error:loiTaiNha} = useNhaDaLuu(nguoiDung?.email);
  const [khu, setKhu] = useKhuVuc();
  const [ngay] = useNgay();
  const dau = useRef<HTMLDivElement>(null);
  const [buoc, setBuoc] = useState(0);
  const [loai, setLoai] = useState<LoaiCongTrinh>("nha-o");
  const [phan, setPhan] = useState(PHAN_MAC_DINH["nha-o"]);
  const [tuNhap, setTuNhap] = useState<string | null>(null);
  const [nguonNhap,setNguonNhap]=useState<Nguon>('nhap-tay');
  const [dangLuu,setDangLuu]=useState(false);
  const [tienChu, setTienChu] = useState(TIEN_MAC_DINH);
  const [thongBao, setThongBao] = useState("");

  const mucNgay = tuNhap === null ? mucOnNhatNgay(khu, ngay) : null;
  const ngoaiGiaiPhap = mucOnNgoaiGiaiPhap(khu, ngay, tuNhap);
  const ngoai = ngoaiGiaiPhap ?? Number.NaN;
  const nganSach = Number(tienChu);
  const loiNha =
    tuNhap === null && ngoaiGiaiPhap === null
      ? `Chưa có dữ liệu mô phỏng cho ngày ${vietNgay(ngay)}. Hãy chọn ngày có dữ liệu hoặc tự nhập mức ồn ngoài nhà.`
      : tuNhap !== null && (tuNhap === "" || !(ngoai >= 30 && ngoai <= 120))
        ? "Mức ồn ngoài nhà cần từ 30 đến 120 dBA."
        : phan.some((p) => p.boPhan !== "khe" && !(p.dienTich > 0 && p.dienTich <= 1000))
          ? "Diện tích cần lớn hơn 0 và không quá 1.000 m²."
          : phan.some((p) => p.boPhan === "khe" && !(p.dienTich >= 0.0001 && p.dienTich <= 1))
            ? "Khe hở cần từ 1 đến 10.000 cm²."
            : null;
  const loiTien = tienChu === "" || !Number.isFinite(nganSach) || nganSach<0 ? "Ngân sách phải là số từ 0 đồng trở lên." : null;

  const nha: HoSoNha = { loai, mucOnNgoai: ngoai, phan, nguon: tuNhap === null ? "mo-phong" : nguonNhap };
  const truoc = loiNha ? null : simulateHome(nha);
  const kq = loiNha || loiTien ? null : optimizeBudget(nha, nganSach);
  const maiTon = phan.some((p) => p.vatLieuId === "ton");

  const sangBuoc = (b: number) => {
    setBuoc(b);
    setThongBao("");
    dau.current?.scrollIntoView({ block: "start" });
  };
  const doiLoai = (l: LoaiCongTrinh) => {
    setLoai(l);
    setPhan(PHAN_MAC_DINH[l]);
  };
  const doiVatLieu = (b: BoPhan, id: string) =>
    setPhan(phan.map((p) => (p.boPhan === b ? taoPhan(id, p.dienTich) : p)));
  const doiDienTich = (b: BoPhan, v: number) =>
    setPhan(phan.map((p) => (p.boPhan === b ? { ...p, dienTich: v } : p)));
  // Về đúng như lúc mới mở trang: hồ sơ, vật liệu, mức ồn, ngân sách và kết quả
  const lamLai = () => {
    doiLoai("nha-o");
    setTuNhap(null);
    setNguonNhap("nhap-tay");
    setTienChu(TIEN_MAC_DINH);
    sangBuoc(0);
  };
  const moViDu = () => {
    setLoai("nha-o");
    setPhan(KICH_BAN_CHUAN.phan);
    setTuNhap(String(KICH_BAN_CHUAN.ngoai));
    setNguonNhap("mo-phong");
    setTienChu(String(KICH_BAN_CHUAN.nganSach));
    setThongBao("Đã mở ví dụ mẫu: tường 10 m², cửa sổ 2 m², khe 100 cm², không tính mái, có 5 triệu đồng. Bấm Tiếp để xem kết quả.");
  };
  const moNhaCu = (cu: HoSoNha) => {
    setLoai(cu.loai);
    setPhan(cu.phan);
    setTuNhap(String(cu.mucOnNgoai));
    setNguonNhap(cu.nguon);
    setThongBao("Đã mở hồ sơ nhà bạn lưu.");
  };
  const luu = async () => {
    if (!nguoiDung||dangLuu) return;
    setDangLuu(true);
    try {await luuNha(nguoiDung.email, nha, khu);setThongBao("Đã lưu hồ sơ nhà.");}
    catch(error){setThongBao(error instanceof Error?error.message:'Không lưu được hồ sơ.');}
    finally{setDangLuu(false);}
  };

  const veToHop = (t: ToHop) => (
    <ol className={g["giai-phap__viec"]}>
      {t.phuongAn.map((p) => (
        <li key={p.id}><strong>{p.ten}</strong> <span>khoảng {tien(tinhGia(p, nha))}</span></li>
      ))}
    </ol>
  );

  const buocNha = (
    <div className={f.form}>
      <h2>Kể về một phòng trong nhà bạn</h2>
      {loiTaiNha&&<p role="alert" className={f.form__loi}>{loiTaiNha}</p>}
      {daLuu && <button type="button" className={f["form__nut-phu"]} onClick={() => moNhaCu(daLuu)}>Mở nhà đã lưu</button>}
      <button type="button" className={f["form__nut-phu"]} onClick={moViDu}>Xem ví dụ mẫu của nhóm</button>
      <fieldset className={f.form__nhom}>
        <legend>Đây là</legend>
        <label className={f.form__chon}><input type="radio" name="loai" checked={loai === "nha-o"} onChange={() => doiLoai("nha-o")} /> Nhà ở</label>
        <label className={f.form__chon}><input type="radio" name="loai" checked={loai === "truong-hoc"} onChange={() => doiLoai("truong-hoc")} /> Trường học</label>
      </fieldset>
      {BO_PHAN.map((b) => {
        const p = phan.find((x) => x.boPhan === b);
        if (!p) return null;
        return (
          <div key={b} className={b === "khe" && p.vatLieuId === "kin" ? undefined : g["giai-phap__dong"]}>
            <label className={f.form__o}>
              {HOI[b]}
              <select className={f.form__nhap} value={p.vatLieuId} onChange={(e) => doiVatLieu(b, e.target.value)}>
                {VAT_LIEU.filter((v) => v.boPhan === b).map((v) => <option key={v.id} value={v.id}>{v.ten}</option>)}
              </select>
            </label>
            {b !== "khe" && (
              <label className={f.form__o}>
                Số m²
                <input className={f.form__nhap} type="number" inputMode="decimal" min={0.1} step={0.1}
                  value={p.dienTich || ""} onChange={(e) => doiDienTich(b, Number(e.target.value))} />
              </label>
            )}
            {b === "khe" && p.vatLieuId !== "kin" && (
              <>
                <label className={f.form__o}>
                  Số cm² hở
                  <input className={f.form__nhap} type="number" inputMode="numeric" min={1} max={10000} step={1}
                    value={p.dienTich ? Math.round(p.dienTich * 10000) : ""} onChange={(e) => doiDienTich(b, Math.round(Number(e.target.value)) / 10000)} />
                </label>
                <p className={`${f["form__goi-y"]} ${g["giai-phap__het-dong"]}`}>
                  Web giả định hở ít là 100 cm², hở nhiều là 300 cm². Khe rộng 1 cm, dài 1 m là 100 cm².
                </p>
              </>
            )}
          </div>
        );
      })}
      <label className={f.form__o}>
        Bên ngoài ồn cỡ nào?
        <select className={f.form__nhap} value={tuNhap === null ? khu : TU_NHAP}
          onChange={(e) => {
            if (e.target.value === TU_NHAP) {setNguonNhap('nhap-tay');return setTuNhap(Number.isFinite(ngoai) ? String(ngoai) : "");}
            setTuNhap(null);
            setKhu(e.target.value);
          }}>
          {DS_TRAM.map((t) => {
            const db = mucOnNhatNgay(t.id, ngay);
            return <option key={t.id} value={t.id}>Như ở {t.ten} ({db === null ? "chưa có dữ liệu" : `${db.toFixed(0)} dBA`})</option>;
          })}
          <option value={TU_NHAP}>Tôi tự nhập số</option>
        </select>
        {tuNhap === null && (
          <span className={f["form__goi-y"]}>
            {mucNgay === null
              ? `Ngày ${vietNgay(ngay)} chưa có dữ liệu mô phỏng ở ${timTram(khu).ten}.`
              : `Lấy giờ ồn nhất ngày ${vietNgay(ngay)} ở ${timTram(khu).ten}, số mô phỏng.`}
          </span>
        )}
      </label>
      {tuNhap !== null && (
        <label className={f.form__o}>
          Mức ồn ngoài nhà (dBA)
          <input className={f.form__nhap} type="number" inputMode="numeric" value={tuNhap} onChange={(e) => {setNguonNhap('nhap-tay');setTuNhap(e.target.value);}} />
        </label>
      )}
      {loiNha && <p className={f.form__loi} role="alert">{loiNha}</p>}
      {nguoiDung
        ? <button type="button" className={f["form__nut-phu"]} disabled={!!loiNha||dangLuu} onClick={luu}>{dangLuu?'Đang lưu…':'Lưu nhà này'}</button>
        : <p className={f["form__goi-y"]}>Muốn lưu để lần sau khỏi nhập lại? <Link href="/dang-nhap?ve=/giai-phap">Đăng nhập</Link></p>}
      {thongBao && <p className={f.form__xong} role="status">{thongBao}</p>}
    </div>
  );

  const buocLot = truoc && (
    <div>
      <h2>Tiếng ồn vào nhà nhiều nhất qua {TEN_BO_PHAN[truoc.yeuNhat].toLowerCase()}</h2>
      <p>
        Trong 100 phần tiếng ồn lọt vào phòng, có khoảng <strong>{Math.round(truoc.dongGop[0].tyLe * 100)} phần</strong> đi
        qua chỗ này. Sửa ở đây trước sẽ có lợi nhất.
      </p>
      <div className={g["giai-phap__hai-nha"]}>
        <div><p>Ngoài nhà <strong>{ngoai} dBA</strong></p><ThuocDo db={ngoai} /></div>
        <div><p>Trong phòng <strong>{dinhDangSo(truoc.mucTrongNha)} dBA</strong></p><ThuocDo db={truoc.mucTrongNha} /></div>
      </div>
      <p>Căn phòng đang chặn được khoảng <strong>{dinhDangSo(truoc.rTongHop)} dB</strong> (chỉ số cản âm R, ước tính).</p>
    </div>
  );

  const buocTien = (
    <div className={f.form}>
      <h2>Bạn có thể chi bao nhiêu?</h2>
      <div className={g["giai-phap__tien"]}>
        {TIEN_NHANH.map((v) => (
          <button key={v} type="button" aria-pressed={nganSach === v && tienChu !== ""} onClick={() => setTienChu(String(v))}>{tien(v)}</button>
        ))}
      </div>
      <label className={f.form__o}>
        Hoặc gõ số tiền (đồng)
        <input className={f.form__nhap} inputMode="numeric" value={tienChu === "" ? "" : nganSach.toLocaleString("vi-VN")}
          onChange={(e) => setTienChu(e.target.value.replace(/\D/g, "").slice(0, 10))} />
      </label>
      {loiTien && <p className={f.form__loi} role="alert">{loiTien}</p>}
      {kq && truoc && (
        <div aria-live="polite">
          <p>{kq.giaiThich}</p>
          {kq.totNhat.phuongAn.length > 0 && (
            <>
              {veToHop(kq.totNhat)}
              <ul className={g["giai-phap__tom-tat"]}>
                <li><strong>{dinhDangSo(kq.totNhat.tangR)} dB</strong> bớt ồn thêm</li>
                <li><strong>{dinhDangSo(kq.totNhat.sau.mucTrongNha)} dBA</strong> trong phòng sau khi sửa</li>
                <li><strong>{tien(kq.totNhat.chiPhi)}</strong> tổng chi</li>
                <li><strong>{tien(kq.totNhat.tienDu)}</strong> còn lại</li>
              </ul>
            </>
          )}
          {kq.reHon && (
            <>
              <h2>Cách khác, đỡ tốn hơn</h2>
              {veToHop(kq.reHon)}
              <p>Hết khoảng {tien(kq.reHon.chiPhi)}, bớt ồn thêm {dinhDangSo(kq.reHon.tangR)} dB.</p>
            </>
          )}
          {kq.totNhat.chiPhi > 10000000 && <p className={s["trang__canh-bao"]}>Việc trên 10 triệu nên nhờ thợ đến khảo sát trước khi làm.</p>}
        </div>
      )}
    </div>
  );

  return (
    <>
      <DauTrang anh="nha-dan" ten="Nên sửa chỗ nào trước?" moTa="Trả lời vài câu về căn nhà, web chỉ chỗ tiếng ồn lọt vào và việc nên làm theo số tiền bạn có." />
      <div className={s.trang} ref={dau} data-hien>
        <ol className={g["giai-phap__buoc"]}>
          {BUOC.map((ten, i) => (
            <li key={ten}>
              <button type="button" aria-current={buoc === i ? "step" : undefined} disabled={i > 0 && !!loiNha} onClick={() => sangBuoc(i)}>
                <b>{i + 1}</b> <span>{ten}</span>
              </button>
            </li>
          ))}
        </ol>

        {buoc < 3 && (
          <div className={g["giai-phap__chinh"]} data-hien>
            <div className={g["giai-phap__hinh"]}>
              {truoc ? <NgoiNha nha={nha} ketQua={truoc} /> : <p>Sửa ô báo lỗi để xem hình.</p>}
              <p>Hình đổi theo loại nhà bạn chọn. Chỗ viền đỏ là chỗ tiếng ồn lọt vào nhiều nhất. Kết quả là ước tính, chỉ số cản âm đang dùng số giả định.</p>
            </div>
            {buoc === 0 && (
              <section className={g["giai-phap__cach-biet"]}>
                <h2>Không biết chọn loại nào?</h2>
                <ul>
                  <li><strong>Tường:</strong> đo ở chỗ cửa. Dày cỡ một gang tay là loại 20 cm, dày cỡ nửa gang là loại 10 cm.</li>
                  <li><strong>Cửa có khít không:</strong> kẹp tờ giấy vào cửa rồi đóng lại. Rút ra dễ dàng là cửa hở.</li>
                  <li><strong>Số m²:</strong> lấy chiều dài nhân chiều rộng. Chưa đo được thì cứ để số có sẵn.</li>
                </ul>
              </section>
            )}
            {buoc === 2 && (
              <section className={`${s.trang__khung} ${g["giai-phap__gia"]}`}>
                <h2>Giá và hệ số web đang giả định</h2>
                <div className={s.trang__cuon}>
                  <table className={s.trang__bang}>
                    <thead><tr><th>Việc làm</th><th>Giá đang dùng</th><th>Khoảng tham khảo</th><th>R sau khi làm</th></tr></thead>
                    {[false, true].map((moRong) => (
                      <tbody key={String(moRong)}>
                        <tr><th colSpan={4} scope="rowgroup">{moRong ? "Phần mở rộng (tường, mái)" : "Kịch bản chuẩn"}</th></tr>
                        {PHUONG_AN.filter((p) => p.moRong === moRong).map((p) => (
                          <tr key={p.id}><td>{p.ten}</td><td>{tien(p.gia)}{p.theoM2 && "/m²"}</td><td>{p.khoang}</td><td>{p.rMoi} dB</td></tr>
                        ))}
                      </tbody>
                    ))}
                  </table>
                </div>
                <p>R là chỉ số cản âm, càng cao càng chặn ồn tốt. Đây là số giả định của nhóm, chưa phải báo giá hay kết quả đo.</p>
              </section>
            )}
            <section className={`${s.trang__khung} ${g["giai-phap__noi-dung"]}`}>{[buocNha, buocLot, buocTien][buoc]}</section>
          </div>
        )}
        {buoc === 2 && (
          <div className={s["trang__hai-cot"]} data-hien="hai-ben">
            <section className={g["giai-phap__meo"]}>
              <h2>Chưa có tiền vẫn làm được</h2>
              <ul>{MEO[loai].map((m) => <li key={m}>{m}</li>)}</ul>
            </section>
            <section className={g["giai-phap__nho"]}>
              <h2>Nhớ giữ an toàn</h2>
              <ul>
                <li><strong>Không bịt</strong> lối thoát hiểm, lỗ thông gió, lỗ thoát khí của bếp gas hoặc máy nước nóng gas.</li>
                {maiTon && <li>Mái tôn ồn hơn khi mưa, nên ưu tiên làm trần hoặc lót lớp cách âm dưới mái.</li>}
                <li>Rèm dày chỉ hỗ trợ thêm một chút, không thay được việc bịt khe.</li>
                <li>Giá trên web là số giả định, hãy hỏi cửa hàng gần nhà trước khi làm.</li>
              </ul>
            </section>
          </div>
        )}
        {buoc === 3 && truoc && (kq ? (
          <QuietVerify key={`${ngoai}-${truoc.mucTrongNha.toFixed(1)}-${kq.totNhat.tangR.toFixed(1)}`}
            ngoai={ngoai} trong={truoc.mucTrongNha} duTinh={kq.totNhat.tangR} />
        ) : <p className={s["trang__canh-bao"]}>Bạn quay lại bước 3 nhập số tiền trước nhé.</p>)}

        <div className={g["giai-phap__chuyen"]}>
          {buoc > 0 ? <button type="button" className={f["form__nut-phu"]} onClick={() => sangBuoc(buoc - 1)}>Quay lại</button> : <button type="button" className={f["form__nut-phu"]} onClick={lamLai}>Làm lại từ đầu</button>}
          {buoc < 3
            ? <button type="button" className={f.form__nut} disabled={!!loiNha} onClick={() => sangBuoc(buoc + 1)}>Tiếp: {BUOC[buoc + 1].toLowerCase()}</button>
            : <button type="button" className={f.form__nut} onClick={lamLai}>Làm lại từ đầu</button>}
        </div>
      </div>
    </>
  );
}
