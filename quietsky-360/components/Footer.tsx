import { ANH, type TenAnh } from "@/data/anh";
import s from "./Footer.module.scss";

export default function Footer() {
  return (
    <footer className={s.footer}>
      <div className={s.footer__trong}>
        <p>QuietSky 360. Dự án dự thi Sáng kiến sinh viên vì Đồng Nai, thực hiện bởi Như, Trúc và Hoàng.</p>
        <p>Web không dùng để kết luận mức ồn thật hay việc tuân thủ quy chuẩn. Thời tiết lấy từ Open-Meteo.</p>
        <details>
          <summary>Nguồn ảnh</summary>
          <ul>
            {(Object.keys(ANH) as TenAnh[]).map((k) => (
              <li key={k}>
                <a href={ANH[k].nguon}>{ANH[k].moTa}</a>. Ảnh: {ANH[k].tacGia}, {ANH[k].giayPhep}.
              </li>
            ))}
          </ul>
          <p>Ảnh từ Wikimedia Commons, nhóm đã cắt lại và làm mờ biển số xe.</p>
        </details>
      </div>
    </footer>
  );
}
