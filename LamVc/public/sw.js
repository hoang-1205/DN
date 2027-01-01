// Cho phép cài web lên máy và mở lại được khi mất mạng.
// Có mạng thì luôn lấy bản mới, mất mạng mới dùng bản đã lưu.
const KHO = "quietsky-integrated-v2";
const TRANG = ["/", "/theo-doi", "/lich-bay", "/ban-do-long-thanh.jpg"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(KHO).then((k) => k.addAll(TRANG)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ds) => Promise.all(ds.filter((t) => t !== KHO).map((t) => caches.delete(t))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  // Không lưu dữ liệu tài khoản, API hay web khác
  if (e.request.method !== "GET" || url.origin !== location.origin || url.pathname.startsWith("/api")) return;
  if (["/dang-nhap", "/dang-ky", "/phan-anh", "/giai-phap"].includes(url.pathname) || url.search) return;
  const laTrang = e.request.mode === "navigate";
  const laFile = url.pathname.startsWith("/_next/static") || /\.(jpg|png)$/.test(url.pathname) || url.pathname === "/_next/image";
  if (!laTrang && !laFile) return;

  e.respondWith(
    (async () => {
      const kho = await caches.open(KHO);
      const khoa = laTrang ? url.pathname : e.request;
      if (laFile) {
        const daLuu = await kho.match(khoa);
        if (daLuu) return daLuu;
      }
      try {
        const moi = await fetch(e.request);
        if (moi.ok) await kho.put(khoa, moi.clone());
        return moi;
      } catch {
        return (await kho.match(khoa)) ?? (laTrang ? await kho.match("/") : undefined) ?? Response.error();
      }
    })(),
  );
});
