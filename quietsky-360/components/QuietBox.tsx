import { BUOC_MAY_DO, SO_MAY_DA_LAP } from "@/data/thiet-bi";
import s from "./QuietBox.module.scss";

interface Props {
  ten: string;
  mat: boolean;
  doi: () => void;
}

export default function QuietBox({ ten, mat, doi }: Props) {
  return (
    <section className={s.may} id="may-do">
      <div className={s.may__dau}>
        <h2>Máy đo QuietBox (IoT)</h2>
        <p className={s["may__trang-thai"]}>{SO_MAY_DA_LAP > 0 ? `Đang nối ${SO_MAY_DA_LAP} máy` : "Chưa kết nối máy nào"}</p>
      </div>
      <p>
        Các số trên web hiện là <strong>mô phỏng</strong>. Sau vòng sơ khảo, nhóm sẽ làm máy đo thật và nối vào trang này:
      </p>
      <ol className={s.may__buoc}>
        {BUOC_MAY_DO.map((b) => <li key={b.ten}><strong>{b.ten}</strong>{b.moTa}</li>)}
      </ol>
      <p>Quá 5 phút máy không gửi số mới thì web báo &quot;Mất kết nối&quot; và làm mờ số cũ.</p>
      <button type="button" className={s.may__nut} onClick={doi}>{mat ? `Nối lại trạm ${ten}` : `Thử ngắt trạm ${ten}`}</button>
    </section>
  );
}
