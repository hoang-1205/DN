import { useSyncExternalStore } from "react";

interface LoiMoiCai extends Event {
  prompt: () => Promise<void>;
}

export type May = "iphone" | "android" | "may-tinh";

let loiMoi: LoiMoiCai | null = null;
const nguoiNghe = new Set<() => void>();
const bao = () => nguoiNghe.forEach((f) => f());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    loiMoi = e as LoiMoiCai;
    bao();
  });
  window.addEventListener("appinstalled", () => {
    loiMoi = null;
    bao();
  });
}

const dangKy = (f: () => void) => {
  nguoiNghe.add(f);
  return () => nguoiNghe.delete(f);
};

export const useCoTheCai = (): boolean => useSyncExternalStore(dangKy, () => loiMoi !== null, () => false);

export async function caiLenMay(): Promise<void> {
  await loiMoi?.prompt();
  loiMoi = null;
  bao();
}

const xemMay = (): May => {
  const ten = navigator.userAgent;
  // iPad đời mới tự nhận là máy Mac nên phải xem thêm có cảm ứng không
  if (/iPhone|iPad/.test(ten) || (ten.includes("Macintosh") && navigator.maxTouchPoints > 1)) return "iphone";
  return ten.includes("Android") ? "android" : "may-tinh";
};

// null: chưa biết (đang ở server) hoặc web đã được cài rồi
export const useMayCanCai = (): May | null =>
  useSyncExternalStore(
    dangKy,
    () => (window.matchMedia("(display-mode: standalone)").matches ? null : xemMay()),
    () => null,
  );
