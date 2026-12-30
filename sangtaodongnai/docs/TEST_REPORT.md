# Báo Cáo Kiểm Thử Thực Tế – QuietSky 360 Core

- **Ngày cập nhật:** 30/12/2026 (sau vòng Code Review & Optimization)
- **Môi trường:** Windows, PowerShell, Node.js `v26.13.0`, npm `11.20.0`, TypeScript `5.7.3`, Vitest `3.2.7`
- **Người phụ trách:** Trúc (Thuật toán, dữ liệu mô phỏng và kiểm thử)

---

## 1. Tổng hợp kết quả các lệnh kiểm tra

| Lệnh | Mục đích | Kết quả | Chi tiết |
|---|---|---|---|
| `npm run typecheck` | Kiểm tra kiểu TypeScript (`tsc --noEmit`, `strict: true`, không `any`) | **ĐẠT (Exit 0)** | 0 lỗi kiểu trên toàn bộ `src/` và `tests/` |
| `npm run build` | Biên dịch mã nguồn ra `dist/` (`tsc -p tsconfig.build.json`) | **ĐẠT (Exit 0)** | Sinh đầy đủ `.js`, `.d.ts`, `.map` trong `dist/` |
| `npm test` | Chạy bộ kiểm thử tự động (`vitest run`) | **ĐẠT (37/37)** | 5/5 file đạt, 0 lỗi |
| `npm run benchmark` | Đo hiệu năng QuietTwin, QuietBudget (5–20 ứng viên) và thống kê 2.688–100.000 mẫu | **ĐẠT (Exit 0)** | Chi tiết xem `docs/OPTIMIZATION_REPORT.md` |

---

## 2. Chi tiết 37 trường hợp kiểm thử đã chạy

### 2.1. `tests/acoustics.test.ts` – QuietTwin (7/7 đạt)
1. Tính đúng $R_{\text{total}} \approx 28{,}58\ \text{dB}$ và mức ồn trong nhà ước tính cho kịch bản chuẩn.
2. Xác định đúng bộ phận đóng góp truyền âm lớn nhất là khe hở ($>60\%$ năng lượng truyền âm) và tổng phần trăm xấp xỉ 100%.
3. Đảm bảo không cộng tuyến tính dB ($R_{\min} \le R_{\text{total}} \le R_{\max}$).
4. Hỗ trợ mô phỏng phòng học (`school`) và nhà mái tôn kèm giải thích tiếng Việt.
5. Báo lỗi `RangeError` khi diện tích âm hoặc bằng 0.
6. Báo lỗi `RangeError` khi có `NaN`, `Infinity` hoặc mảng cấu kiện rỗng.
7. *(Mới)* Không làm đột biến `HomeModel` đầu vào (`Object.freeze`) và chặn danh sách vượt `MAX_BUILDING_COMPONENTS` (500).

### 2.2. `tests/budget.test.ts` – QuietBudget & Gợi ý (10/10 đạt)
8. Xử lý ngân sách `0 đồng`: chi phí 0đ, không vượt ngân sách, trả về mẹo sinh hoạt miễn phí có cảnh báo an toàn thông gió.
9. Ngân sách thấp (`200.000đ`): chọn đúng xử lý khe hở, tăng $R$ khoảng $+3{,}99\ \text{dB}$.
10. Ngân sách đủ lớn (`5.000.000đ`) trên kịch bản chuẩn: chọn bịt khe + kính hộp, chi phí `3.650.000đ`, dư `1.350.000đ`, tăng $+12{,}44\ \text{dB}$, tối đa 3 phương án thay thế.
11. Không bao giờ chọn đồng thời hai giải pháp xung đột (`conflictGroup`) hoặc trùng cùng một bộ phận (`targetComponentId`).
12. Khi hai phương án có hiệu quả cải thiện bằng nhau, ưu tiên phương án ít tốn tiền hơn.
13. Kiểm tra tính đơn điệu trên 8 mức ngân sách từ `0đ` đến `50.000.000đ`.
14. Kiểm tra `compareUpgradePlans` và báo lỗi `RangeError` khi ngân sách âm / `NaN` / `Infinity`.
15. Kiểm tra đủ 7 nhóm gợi ý thực tế (`RECOMMENDATIONS_CATALOG`) và cảnh báo an toàn thông gió / khí gas.
16. *(Mới)* Kiểm chứng chéo **Branch-and-Bound khớp tuyệt đối với duyệt toàn bộ (brute-force)** trên tập ứng viên nhỏ và không làm đột biến đầu vào.
17. *(Mới)* Kiểm tra cờ `wasCandidateCapped`, ghi chú xấp xỉ an toàn và báo lỗi khi `maxCandidates <= 0`.

### 2.3. `tests/verification.test.ts` – QuietVerify (5/5 đạt)
18. Kịch bản chuẩn ($D_{\text{before}}=22$, $D_{\text{after}}=30$, cải thiện $8\ \text{dB}$, lệch $2\ \text{dB}$, nhãn `simulated`).
19. Trường hợp mức ồn ngoài nhà thay đổi giữa hai lần đo (ngoài 70→82, trong 50→54 → cải thiện $+8\ \text{dB}$).
20. Trường hợp cải thiện âm ($-3\ \text{dB}$, `worsened`) và trường `deviceId` cho QuietBox giai đoạn sau.
21. Giữ nguyên nhãn `DataSource` và báo lỗi khi đầu vào có `NaN`, `Infinity` hoặc số âm.
22. *(Mới)* Từ chối đầu vào chưa đủ dữ liệu (thiếu `predictedImprovementDb` / `dataSource` sai) mà không mặc định `10 dB`, kiểm tra thông điệp kịch bản minh họa độc lập.

### 2.4. `tests/noise.test.ts` – QuietMap / QuietLive / QuietTime (10/10 đạt)
23. Tính đúng trung bình năng lượng $L_{Aeq}$ (`67,40 dB` cho 60 & 70 dB, khác trung bình cộng `65 dB`).
24. Tính đúng $L_{Aeq}$ khi các mẫu có thời lượng khác nhau (`900s` và `300s` → `65,12 dB`).
25. Trả `insufficient_data` và `laeqDb: null` (không trả `0 dB`) khi dữ liệu trống hoặc toàn mẫu lỗi/mưa gió.
26. Loại bỏ dữ liệu trùng lặp và tách riêng mẫu mưa gió / bất thường khỏi thống kê hợp lệ.
27. Cấm trộn lẫn dữ liệu `simulated` với `experimental` khi chưa lọc riêng theo nguồn.
28. Phân loại đúng màu hiển thị tại toàn bộ giá trị biên (`54.99`, `55`, `64.99`, `65`, `74.99`, `75`).
29. Xác định đúng trạng thái mất kết nối (`offline`) khi trạm không cập nhật quá 5 phút.
30. Kiểm tra đủ 4 trạm, 2.688 mẫu, nhãn `simulated`, thống kê 7 ngày, giờ ồn/yên và múi giờ VN.
31. *(Mới)* Sinh dữ liệu mô phỏng cho **tháng 01/2027**, thống kê theo tuần (`getWeeklyStatistics`), không báo offline giả khi không truyền đồng hồ tham chiếu, và kiểm tra **ranh giới giao thừa 2026→2027** theo giờ Việt Nam (`16:59:59Z` vs `17:00:00Z`).
32. *(Mới)* Phát hiện trùng lặp khác định dạng múi giờ (`+07:00` vs `Z`), phát hiện khoảng đo chồng lấn (`overlappingIntervalCount`), và xử lý ổn định tập dữ liệu lớn **20.000 mẫu**.

### 2.5. `tests/flights.test.ts` – QuietFlight (5/5 đạt)
33. Đủ 26 chuyến bay giả lập, 100% nhãn `simulated`, chỉ dùng `"Hãng A"` và `"Hãng B"`.
34. Lọc theo mã khu vực (`ST-LT-01`) và từ khóa tên khu vực (`Lộc An`).
35. Lọc theo khung giờ Việt Nam, quy đổi đúng mốc UTC sang `Asia/Ho_Chi_Minh`, báo lỗi khi giờ không hợp lệ.
36. Thống kê theo giờ, khu vực, giờ đông nhất / ít chuyến nhất kèm cảnh báo mô phỏng.
37. *(Mới)* Sinh lịch bay mô phỏng theo ngày chọn trong **tháng 01/2027** (`generateSimulatedFlightSchedules("2027-01-15")`) và báo lỗi khi sai định dạng ngày.
