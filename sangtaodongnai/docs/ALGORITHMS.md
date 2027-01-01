# Cơ Sở Thuật Toán & Giới Hạn Khoa Học – QuietSky 360

Tài liệu này tóm tắt công thức, cơ sở toán học của thuật toán tối ưu và giới hạn khoa học của từng module trong `src/lib/quietsky/`. Để xem đầy đủ danh mục tài liệu tham khảo đã xác minh, kế hoạch kiểm chứng QuietBox và câu hỏi phản biện giám khảo, xem [docs/SCIENTIFIC_BASIS.md](SCIENTIFIC_BASIS.md).

---

## 1. QuietTwin – Mô phỏng khả năng cản âm tổng hợp (`acoustics.ts`)

### 1.1. Công thức

Với $n$ cấu kiện không trùng diện tích, cấu kiện thứ $i$ có diện tích $S_i\ (\text{m}^2)$ và chỉ số cản âm giả định $R_i\ (\text{dB})$:

$$\tau_i = 10^{-R_i / 10}$$

$$R_{\text{total}} = -10 \times \log_{10}\left(\frac{\sum_{i=1}^{n} S_i \cdot 10^{-R_i / 10}}{\sum_{i=1}^{n} S_i}\right)$$

$$P_i = \frac{S_i \cdot 10^{-R_i / 10}}{\sum_{j=1}^{n} S_j \cdot 10^{-R_j / 10}} \times 100\%$$

$$L_{\text{indoor, est}} = L_{\text{outdoor}} - R_{\text{total}}$$

- Phép tính trong `computeAcousticMetrics()` thực hiện một lượt, giữ giá trị chưa làm tròn ở bước trung gian và chỉ làm tròn 2 chữ số thập phân khi xuất kết quả hiển thị.
- **Không** lấy trung bình cộng hay cộng tuyến tính các giá trị dB.

### 1.2. Ví dụ kịch bản chuẩn (minh họa hiệu ứng khe hở)

Tường $10\ \text{m}^2$ ($45\ \text{dB}$), cửa sổ $2\ \text{m}^2$ ($25\ \text{dB}$), khe hở $0{,}01\ \text{m}^2$ ($0\ \text{dB}$):
- Khe hở chỉ chiếm $0{,}08\%$ diện tích nhưng chiếm **~60,1%** tổng năng lượng truyền âm ($\tau = 1$).
- $R_{\text{total}}$ ban đầu $\approx 28{,}58\ \text{dB}$. Chỉ thay kính hộp ($35\ \text{dB}$) tăng lên $30{,}40\ \text{dB}$ ($+1{,}82\ \text{dB}$); kết hợp bịt khe ($45\ \text{dB}$) + thay kính hộp tăng lên $41{,}02\ \text{dB}$ ($+12{,}44\ \text{dB}$).

### 1.3. Giới hạn khoa học
- Cơ sở công thức truyền âm tổng hợp đối chiếu theo *Applied Sciences* 2020, 10(21), 7434 (`DOI: 10.3390/app10217434`, **mục 2.2, phương trình (4) và (6)**).
- Mô hình `OutdoorNoise - R_total` là ước tính giản lược, **không phải Digital Twin 3D** và **không đạt chuẩn ASTM E1332-22 (OITC) hay ISO 12354-3**. Đối chiếu với **phương trình (3)** của bài báo *Applied Sciences* 2020, mô hình QuietTwin chưa tính đầy đủ các thành phần hiệu chỉnh gồm phổ tần 1/3 octave (đặc biệt dải tần thấp 80–250 Hz của máy bay), thể tích phòng, độ hấp thụ âm bề mặt, hướng nguồn âm, nhiễu xạ góc ($\Delta_{DFL}$) và truyền âm gián tiếp (flanking).

---

## 2. QuietBudget – Thuật toán Branch-and-Bound tối ưu theo ngân sách (`budget.ts`)

### 2.1. Cơ sở toán học

Vì $S_{\text{total}}$ không đổi và $-10\log_{10}(E / S_{\text{total}})$ nghịch biến nghiêm ngặt theo tổng năng lượng truyền âm $E$, bài toán tối đa hóa $R_{\text{total}}(X)$ tương đương chính xác với tối đa hóa tổng độ giảm năng lượng truyền âm cộng tính trên các cấu kiện độc lập:

$$\max_{X} \sum_{u \in X} \Delta E(u), \quad \Delta E(u) = S_c \cdot \left(10^{-R_{\text{before}}/10} - 10^{-R_{\text{after}}/10}\right) > 0$$

thỏa ràng buộc $\sum_{u \in X} \text{cost}(u) \le B$ và mỗi cấu kiện / `conflictGroup` chọn tối đa 1 phương án.

### 2.2. Triển khai tối ưu chính xác

1. **Tính trước $O(1)$/bước:** Tính sẵn `costVnd` và `energyReduction` ($\Delta E$) cho mọi ứng viên khả thi.
2. **Sắp xếp nhóm xung đột:** Xếp giảm dần theo $\Delta E$ để sớm tìm được nghiệm tốt, tăng hiệu quả cắt nhánh.
3. **Branch-and-Bound với cận trên hợp lệ:** Tính mảng đuôi `suffixMaxReduction[g]` bằng tổng $\max \Delta E$ của các nhóm từ $g$ đến hết. Khi đã đủ $K = 4$ phương án trong bộ đệm Top-$K$ và nhánh hiện tại không thể chạm ngưỡng của phương án thứ 4, cắt toàn bộ nhánh con mà **không bao giờ loại nhầm nghiệm tối ưu hay Top-3 phương án thay thế**.
4. **Bộ nhớ $O(N + 4)$:** Chỉ khởi tạo đối tượng `UpgradePlan` đầy đủ cho tối đa 4 phương án cuối cùng.
5. **Tiêu chí xếp hạng:** Ưu tiên giảm năng lượng âm lớn nhất ($R_{\text{total}}$ cao nhất); nếu bằng nhau chọn chi phí thấp hơn; sau đó chọn ít hạng mục hơn.
6. **Điều kiện hiệu lực & giới hạn an toàn (`maxCandidates = 20`):** Chứng minh tính tối ưu của QuietBudget **chỉ áp dụng khi các giả thiết toán học và điều kiện về giải pháp không xung đột được thỏa mãn, trên tập ứng viên được xét**. Khi số ứng viên vượt giới hạn an toàn `maxCandidates = 20`, hệ thống rút gọn ứng viên trước và gắn cờ `wasCandidateCapped = true` kèm ghi chú rõ là **xấp xỉ an toàn** (không tuyên bố tối ưu tuyệt đối trên tập gốc).

---

## 3. QuietVerify – Công thức đối chiếu trước và sau (`verification.ts`)

$$D_{\text{before}} = L_{\text{outdoor, before}} - L_{\text{indoor, before}}, \qquad D_{\text{after}} = L_{\text{outdoor, after}} - L_{\text{indoor, after}}$$

$$\text{Improvement} = D_{\text{after}} - D_{\text{before}}, \qquad \text{Error} = \left|\text{PredictedImprovement} - \text{Improvement}\right|$$

- Tham khảo nguyên lý so sánh độ suy giảm chênh lệch trong/ngoài (tương đồng ý niệm NLR trong hướng dẫn FAA AC 150/5000-9B ở dạng giản lược).
- Không tự mặc định `predictedImprovementDb = 10` khi thiếu dữ liệu; không ẩn kết quả cải thiện âm (`worsened`); luôn giữ nguyên nhãn `DataSource` (`simulated` / `experimental` / `official`).

---

## 4. QuietLive / QuietTime – Trung bình năng lượng $L_{Aeq}$ (`noise.ts`)

Dựa trên *FHWA Noise Measurement Handbook* (**FHWA-HEP-18-065**, 2018 – **trang in 142, trang 159 của PDF, phương trình 16-7**), công thức trong QuietSky 360 (`calculateLAeq`) là **dạng tổng quát theo trọng số thời lượng** $t_i$:

$$L_{Aeq} = 10 \times \log_{10}\left(\frac{\sum_{i=1}^{m} t_i \cdot 10^{L_i / 10}}{\sum_{i=1}^{m} t_i}\right)$$

- Tính một lượt $O(N)$ (`aggregateReadingsSinglePass`), chuẩn hóa múi giờ `Asia/Ho_Chi_Minh` (UTC+07:00), chống trùng lặp, phát hiện khoảng đo chồng lấn (`overlappingIntervalCount`), tách mẫu mưa gió/bất thường, không trả `0 dB` khi thiếu dữ liệu (`null` + `insufficient_data`), và cấm trộn lẫn `simulated` với nguồn đo thật.

---

## 5. Phân biệt kiểm thử phần mềm và kiểm chứng khoa học thực nghiệm

- **Kiểm thử phần mềm (37/37 unit test đạt):** Xác nhận thuật toán chạy đúng công thức toán học, xử lý lỗi biên (`NaN`, `Infinity`, số âm, dữ liệu thiếu/trùng), khớp với brute-force và ổn định hiệu năng.
- **Kiểm chứng khoa học thực nghiệm:** Chưa thực hiện ở vòng sơ khảo; sẽ triển khai sau sơ khảo bằng thiết bị **QuietBox** đã hiệu chuẩn đối chiếu máy đo chuẩn (chi tiết ở Mục 7 của [docs/SCIENTIFIC_BASIS.md](SCIENTIFIC_BASIS.md)).
