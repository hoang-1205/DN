import { TEN_BO_PHAN } from "@/data/vat-lieu";
import type { BoPhan, HoSoNha, KetQuaNha } from "@/types";
import s from "./NgoiNha.module.scss";

interface Dang {
  x: number;
  w: number;
  mai: string;
  cuaSo: number[];
  cua: number;
}

const DANG: Record<HoSoNha["loai"], Dang> = {
  "nha-o": { x: 120, w: 200, mai: "M102,136 L150,84 H290 L338,136 Z", cuaSo: [236], cua: 146 },
  "truong-hoc": { x: 106, w: 230, mai: "M90,136 L118,98 H324 L352,136 Z", cuaSo: [116, 228, 282], cua: 172 },
};

const NHAN: Record<BoPhan, [number, number]> = { mai: [220, 36], tuong: [50, 196], "cua-so": [390, 166], khe: [390, 244] };

// Vân vật liệu: gạch xây, tôn sóng, ngói, bê tông
function Van() {
  return (
    <defs>
      {(["gach-day", "gach-mong"] as const).map((v) => (
        <pattern key={v} id={`van-${v}`} width={26} height={16} patternUnits="userSpaceOnUse">
          <rect width={26} height={16} className={s[`vl--${v}`]} />
          <path d="M0,0 H26 M0,8 H26 M6,0 V8 M19,8 V16" className={s["vl--mach"]} />
        </pattern>
      ))}
      <pattern id="van-ton" width={10} height={10} patternUnits="userSpaceOnUse">
        <rect width={10} height={10} className={s["vl--ton"]} /><rect width={4} height={10} className={s["vl--ton-toi"]} />
      </pattern>
      <pattern id="van-ngoi" width={14} height={11} patternUnits="userSpaceOnUse">
        <rect width={14} height={11} className={s["vl--ngoi"]} />
        <path d="M0,0 Q0,9 7,9 Q14,9 14,0" className={s["vl--ngoi-toi"]} />
      </pattern>
      <pattern id="van-be-tong" width={40} height={24} patternUnits="userSpaceOnUse">
        <rect width={40} height={24} className={s["vl--be-tong"]} />
        <path d="M6,5 h2 M23,11 h2 M34,3 h1 M13,18 h2 M30,20 h2" className={s["vl--be-tong-toi"]} />
      </pattern>
    </defs>
  );
}

const VAN: Record<string, string> = {
  "gach-day": "url(#van-gach-day)", "gach-mong": "url(#van-gach-mong)", "vach-ton": "url(#van-ton)",
  ton: "url(#van-ton)", ngoi: "url(#van-ngoi)", "be-tong": "url(#van-be-tong)",
};

export default function NgoiNha({ nha, ketQua }: { nha: HoSoNha; ketQua: KetQuaNha }) {
  const d = DANG[nha.loai];
  const vl = (b: BoPhan) => nha.phan.find((p) => p.boPhan === b)?.vatLieuId ?? "";
  const yeu = (b: BoPhan) => (ketQua.yeuNhat === b ? s["nha__phan--yeu"] : "");
  const cuoiCuaSo = d.cuaSo[d.cuaSo.length - 1] + 48;
  const duong: Record<BoPhan, string> = {
    mai: "M220,58 V104",
    tuong: `M90,196 H${d.x + 8}`,
    "cua-so": `M352,178 H${cuoiCuaSo - 8}`,
    khe: `M352,248 H${d.cua + 54}`,
  };

  return (
    <svg viewBox="0 0 440 300" className={s.nha} role="img"
      aria-label={`Âm thanh lọt vào nhiều nhất qua ${TEN_BO_PHAN[ketQua.yeuNhat].toLowerCase()}`}>
      <Van />
      <rect x={0} y={272} width={440} height={28} className={s.nha__dat} />
      <rect x={d.x - 8} y={266} width={d.w + 16} height={10} className={s.nha__them} />
      <rect x={d.x} y={134} width={d.w} height={134} fill={VAN[vl("tuong")]} className={`${s.nha__phan} ${yeu("tuong")}`} />
      <rect x={d.x} y={134} width={d.w} height={12} className={s.nha__bong} />
      <path d={d.mai} fill={VAN[vl("mai")] ?? VAN["be-tong"]} className={`${s.nha__phan} ${yeu("mai")}`} />
      {d.cuaSo.map((x) => (
        <g key={x}>
          <rect x={x - 4} y={156} width={56} height={52} className={s.nha__khung} />
          <rect x={x} y={160} width={48} height={44} className={`${s.nha__phan} ${s[`nha__kinh--${vl("cua-so")}`]} ${yeu("cua-so")}`} />
          <path d={`M${x + 4},198 L${x + 20},164 M${x + 12},200 L${x + 26},170`} className={s.nha__anh} />
          <path d={`M${x + 12},160 v44 M${x + 24},160 v44 M${x + 36},160 v44 M${x},182 h48`} className={s.nha__song} />
          <rect x={x - 7} y={207} width={62} height={5} className={s.nha__them} />
        </g>
      ))}
      <rect x={d.cua - 4} y={186} width={56} height={82} className={s.nha__khung} />
      <rect x={d.cua} y={190} width={46} height={78} className={s.nha__cua} />
      <path d={`M${d.cua + 7},197 h13 v28 h-13 z M${d.cua + 26},197 h13 v28 h-13 z M${d.cua + 7},233 h13 v28 h-13 z M${d.cua + 26},233 h13 v28 h-13 z`} className={s["nha__o-cua"]} />
      <circle cx={d.cua + 41} cy={230} r={2.5} className={s.nha__khung} />
      <path d={`M${d.cua + 48},190 V268`} className={`${s.nha__khe} ${s[`nha__khe--${vl("khe")}`]} ${yeu("khe")}`} />
      {ketQua.dongGop.map((g) => (
        <g key={g.boPhan} className={g.boPhan === ketQua.yeuNhat ? s["nha__loi-vao--lon"] : undefined}>
          <path d={duong[g.boPhan]} strokeWidth={3 + g.tyLe * 12} className={s["nha__am-thanh"]} />
          <rect x={NHAN[g.boPhan][0] - 46} y={NHAN[g.boPhan][1] - 28} width={92} height={48} rx={6} className={s.nha__o} />
          <text x={NHAN[g.boPhan][0]} y={NHAN[g.boPhan][1] - 9} textAnchor="middle" className={s.nha__chu}>{TEN_BO_PHAN[g.boPhan]}</text>
          <text x={NHAN[g.boPhan][0]} y={NHAN[g.boPhan][1] + 12} textAnchor="middle" className={s.nha__so}>
            {g.tyLe > 0 && g.tyLe < 0.01 ? "dưới 1%" : `${Math.round(g.tyLe * 100)}%`}
          </text>
        </g>
      ))}
    </svg>
  );
}
