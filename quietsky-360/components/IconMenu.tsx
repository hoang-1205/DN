const HINH = {
  "/": "M12 3 2 12h3v9h5v-6h4v6h5v-9h3z",
  "/theo-doi": "M3 10h3v5H3zM8 6h3v13H8zM13 3h3v18h-3zM18 8h3v8h-3z",
  "/lich-bay": "M21 15v-2l-8-5V3.500a1.500 1.500 0 0 0-3 0V8l-8 5v2l8-2.500V18l-2 1.500V21l3.500-1 3.500 1v-1.500L13 18v-5.500z",
  "/giai-phap": "M14 2 9 7l3 3-9 9 2.500 2.500 9-9 3 3 5-5z",
  "/phan-anh": "M3 9v6h4l9 5V4L7 9zM18 8v8a4.500 4.500 0 0 0 0-8z",
} as const;

export type DuongDan = keyof typeof HINH;

export const MENU: { href: DuongDan; ten: string }[] = [
  { href: "/", ten: "Trang chủ" },
  { href: "/theo-doi", ten: "Theo dõi" },
  { href: "/lich-bay", ten: "Lịch bay" },
  { href: "/giai-phap", ten: "Giải pháp" },
  { href: "/phan-anh", ten: "Phản ánh" },
];

export default function IconMenu({ href }: { href: DuongDan }) {
  return <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor" aria-hidden="true"><path d={HINH[href]} /></svg>;
}
