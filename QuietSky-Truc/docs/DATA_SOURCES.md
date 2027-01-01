# Minh Bạch Nguồn Dữ Liệu – QuietSky 360

Tài liệu này phân loại rõ ràng mọi dữ liệu đang được sử dụng trong lõi thuật toán QuietSky 360 (vòng sơ khảo) thành 3 nhóm: **(1) Dữ liệu mô phỏng (`simulated`)**, **(2) Thông số giả định (`isAssumed: true`)**, và **(3) Cơ sở công thức / tài liệu tham khảo đã xác minh & dữ liệu cần khảo sát thêm**.

Xem phân tích chuyên sâu về công thức, giới hạn khoa học và kế hoạch kiểm chứng thực nghiệm tại [docs/SCIENTIFIC_BASIS.md](SCIENTIFIC_BASIS.md).

---

## 1. Dữ liệu mô phỏng hoàn toàn (`dataSource: "simulated"`)

*Tuyệt đối không coi các tập dữ liệu dưới đây là dữ liệu quan trắc thật hay lịch bay điều hành hàng không.*

| Tập dữ liệu | File mã nguồn | Quy mô & Đơn vị | Ghi chú minh bạch |
|---|---|---|---|
| 4 trạm đo mẫu quanh Long Thành | `src/lib/quietsky/data/stations.ts` | 4 trạm (tọa độ kinh/vĩ độ minh họa) | **Không phải trạm đo thật**; hỗ trợ mốc cố định `31/12/2026` và sinh theo ngày tham chiếu (`generateSimulatedStations`). |
| 2.688 mẫu tiếng ồn (7 ngày, 15 phút/mẫu) | `src/lib/quietsky/data/noise-readings.ts` | 4 trạm × 7 ngày × 96 mẫu; `laeqDb`/`lmaxDb` (dB(A)), `durationSeconds` = 900 giây | Sinh bằng PRNG Mulberry32 với seed cố định `20261231`; hỗ trợ chọn ngày kết thúc (`referenceEndDate`) cho tháng 01/2027+. |
| 26 chuyến bay giả lập | `src/lib/quietsky/data/flight-schedules.ts` | 26 chuyến/ngày (`Hãng A`, `Hãng B`), giờ `Asia/Ho_Chi_Minh` | Không phải lịch bay thật; hỗ trợ sinh theo ngày chọn (`generateSimulatedFlightSchedules`). |
| Kịch bản nhà ở, trường học & QuietVerify | `src/lib/quietsky/data/demo-scenarios.ts` | 3 hồ sơ nhà mẫu + 1 kịch bản Verify độc lập | Dùng để demo thống nhất giữa Trúc – Như – Hoàng; kịch bản Verify là minh họa độc lập, không phải kết quả đo thực tế của phương án vừa chọn. |
| Bảng màu mức ồn (55 / 65 / 75 dB(A)) | `src/lib/quietsky/noise.ts` | Xanh `<55`, Vàng `55–<65`, Cam `65–<75`, Đỏ `>=75` dB(A) | Ngưỡng trực quan hóa do nhóm tự đề xuất, **không phải kết luận vi phạm quy chuẩn hàng không**. |

---

## 2. Thông số vật liệu & chi phí giả định (`isAssumed: true`)

Toàn bộ chỉ số cản âm $R_i$ (`dB`) và đơn giá cải tạo (`VND` hoặc `VND/m²`) trong `src/lib/quietsky/data/materials.ts` và `src/lib/quietsky/data/upgrades.ts` hiện đều giữ nguyên cờ `isAssumed: true`:

| Nhóm cấu kiện | Giá trị $R$ giả định (dB) | Đơn giá giả định trong code | Khung tham khảo nội bộ nhóm | Trạng thái |
|---|---:|---|---|---|
| Tường / vách | 24 – 52 dB | 750.000 VND/m² (ốp vách) | 600.000 – 950.000đ/m² | Chưa khảo sát thực địa, giữ `isAssumed: true`. |
| Mái / trần | 20 – 46 dB | 950.000 VND/m² (trần cách âm) | 800.000 – 1,2 triệu đ/m² | Chưa khảo sát thực địa, giữ `isAssumed: true`. |
| Cửa sổ | 25 – 35 dB | 450.000 VND/m² (gia cố+rèm); 1.750.000 VND/m² (kính hộp) | 1,5 – 4 triệu đ/m² (kính hộp) | Chưa có chứng chỉ OITC/STC cụ thể, giữ `isAssumed: true`. |
| Cửa ra vào | 22 – 34 dB | 350.000 VND (gioăng+chắn chân); 2.200.000 VND/m² (cửa đặc) | Tham khảo minh họa | Chưa khảo sát thực địa, giữ `isAssumed: true`. |
| Khe hở / gioăng | 0 dB (hở) → 45–46 dB (kín) | 150.000 – 250.000 VND (cố định) | 100.000 – 200.000đ (gioăng) | Khe hở $R = 0\ \text{dB}$ là giả định lý thuyết; đơn giá giữ `isAssumed: true`. |

---

## 3. Tài liệu khoa học & tiêu chuẩn tham khảo (kèm mức độ xác minh)

*Dự án **KHÔNG khẳng định** đạt chuẩn FAA, ASTM hay ISO. Các tài liệu dưới đây chỉ làm cơ sở nguyên lý và xác định giới hạn khoa học:*

| Tài liệu | Tổ chức / Tác giả & Năm | Trạng thái xác minh trực tiếp |
|---|---|---|
| *Hassan_SoundReduction.pdf* (`akustik.lth.se`, khóa VTAN01) | Division of Engineering Acoustics, Lund University (LTH), 2018 | **Đường dẫn PDF hiện chuyển hướng và chưa xác minh được toàn văn** (không dùng làm nguồn trích dẫn phương trình trực tiếp). |
| *Evaluation Method for Façade Acoustic Insulation for a Corner Room* (`DOI: 10.3390/app10217434`) | N. Granzotto & E. A. Piana, *Applied Sciences* 10(21), 7434 (2020) | **Đã xác minh:** **Mục 2.2, phương trình (4) và (6)** làm cơ sở cho công thức truyền âm tổng hợp; **phương trình (3)** dùng để giải thích giới hạn của mô hình giản lược QuietTwin. |
| *FHWA Noise Measurement Handbook* (`FHWA-HEP-18-065`) | Federal Highway Administration (U.S. DOT), 06/2018 | **Đã xác minh:** **Trang in 142 (trang 159 của PDF), phương trình 16-7**. Công thức trong QuietSky 360 là **dạng tổng quát theo trọng số thời lượng** $t_i$. |
| *Advisory Circular 150/5000-9B: Guidelines for Sound Insulation of Structures Exposed to Aircraft Noise* | Federal Aviation Administration (FAA), 08/06/2022 | Đã xác minh tên, số hiệu, ngày ban hành và phạm vi (nhà ở/trường học, NLR, thông gió); **chưa mở đọc trực tiếp số trang/mục trong PDF**. |
| *ASTM E1332-22: Standard Classification for Rating Outdoor-Indoor Sound Attenuation* | ASTM International, 2022 | Đã xác minh tên tiêu chuẩn và khái niệm OITC (80–4000 Hz); **chưa truy cập toàn văn (tài liệu bản quyền trả phí)**. |
| QCVN 26:2025/BNNMT & khuyến nghị WHO châu Âu ($L_{\text{den}}$, $L_{\text{night}}$) | Ghi nhận từ tài liệu kế hoạch nội bộ nhóm (30/12/2026) | Chỉ dùng để tham khảo ngữ cảnh; **không** dùng trong code để kết luận vi phạm tiếng ồn máy bay. |

---

## 4. Dữ liệu cần khảo sát và xác minh thêm (sau vòng sơ khảo)

1. **Hoàn thiện trích dẫn mục/trang cho FAA AC 150/5000-9B** (nếu cần đưa vào hồ sơ thuyết minh chi tiết) và không trích dẫn phương trình từ đường dẫn `Hassan_SoundReduction.pdf` khi chưa xác minh được toàn văn.
2. **Báo giá vật liệu và nhân công thực tế tại Long Thành / Biên Hòa** từ ít nhất 2–3 nhà cung cấp địa phương.
3. **Thông số cản âm thực tế theo dải tần** từ chứng chỉ thử nghiệm của nhà sản xuất vật liệu (kính hộp, vách thạch cao bông khoáng, cửa đi).
4. **Dữ liệu đo thực nghiệm từ QuietBox** (ESP32 + INMP441 sau khi hiệu chuẩn với máy đo chuẩn, gắn nhãn `dataSource: "experimental"`).
