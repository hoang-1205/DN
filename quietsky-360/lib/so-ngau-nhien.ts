// Cùng một khóa luôn ra cùng một số, để dữ liệu mẫu không đổi mỗi lần tải trang
export function ngauNhien(khoa: string): number {
  let h = 2166136261;
  for (let i = 0; i < khoa.length; i++) h = Math.imul(h ^ khoa.charCodeAt(i), 16777619);
  h ^= h >>> 15;
  h = Math.imul(h, 2246822507);
  h ^= h >>> 13;
  return (h >>> 0) / 4294967296;
}
