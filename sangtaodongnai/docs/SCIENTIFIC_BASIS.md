# Cơ Sở Khoa Học & Xác Minh Nguồn Dữ Liệu – QuietSky 360

Tài liệu này trình bày hệ thống cơ sở khoa học, đối chiếu công thức trong mã nguồn với các tài liệu chuyên ngành, phân định rõ giữa **kiến thức có nguồn xác minh**, **thông số giả định** và **dữ liệu mô phỏng**, đồng thời cung cấp kế hoạch kiểm chứng thực nghiệm và bộ câu hỏi phản biện dành cho **Trúc** khi trình bày trước ban giám khảo cuộc thi *Sáng kiến sinh viên vì Đồng Nai*.

> **Tuyên bố minh bạch khoa học:**
> 1. Ở vòng sơ khảo, toàn bộ số liệu trạm đo, tiếng ồn, lịch bay và đối chiếu mẫu đều mang nhãn `dataSource: "simulated"` (mô phỏng), **không phải dữ liệu quan trắc thật**.
> 2. Toàn bộ chỉ số cản âm vật liệu và đơn giá cải tạo trong mã nguồn đều gắn cờ `isAssumed: true` (giả định minh họa).
> 3. Dự án **KHÔNG khẳng định** đạt tiêu chuẩn FAA, ASTM hay ISO; các tiêu chuẩn này chỉ được tham khảo về nguyên lý và chỉ rõ khoảng cách giữa mô hình giản lược vòng sơ khảo với phép đo chuẩn.
> 4. **37/37 unit test đạt** là *kiểm thử phần mềm* (xác nhận mã nguồn tính đúng công thức và ràng buộc logic), **KHÔNG phải kiểm chứng khoa học thực nghiệm** ngoài hiện trường.

---

## 1. Cơ sở khoa học của dự án

Khu vực xung quanh Cảng Hàng không Quốc tế Long Thành đối mặt với bài toán quy hoạch và sinh hoạt đô thị gắn với tiếng ồn giao thông và hàng không. Trong thực tế, người dân và trường học gặp ba khoảng trống:
1. **Thiếu thông tin tổng hợp theo năng lượng âm** (thay vì nhìn một con số tức thời hoặc lấy trung bình cộng dB sai nguyên lý vật lý).
2. **Không xác định được điểm yếu truyền âm của vỏ bao che công trình** (ví dụ: đầu tư thay cửa kính đắt tiền nhưng bỏ quên khe hở nhỏ khiến hiệu quả giảm mạnh).
3. **Thiếu công cụ so sánh hiệu quả cải tạo theo ngân sách và phương pháp đối chiếu trước – sau** có bù trừ biến động tiếng ồn môi trường bên ngoài.

QuietSky 360 kết nối ba nguyên lý nền tảng vào một chuỗi hỗ trợ quyết định:
- **Âm học kiến trúc (Building Acoustics):** Phân tích truyền năng lượng âm qua các cấu kiện song song của vỏ bao che (QuietTwin).
- **Tối ưu hóa tổ hợp (Combinatorial Optimization):** Tìm tổ hợp cải tạo phi tuyến đạt mức giảm năng lượng truyền âm tối đa trong giới hạn ngân sách (QuietBudget).
- **Đo lường & thống kê âm thanh môi trường (Environmental Noise Measurement):** Tổng hợp mức âm tương đương theo năng lượng $L_{Aeq}$ và so sánh độ suy giảm chênh lệch trong/ngoài trước – sau (QuietLive/QuietTime & QuietVerify).

---

## 2. Công thức âm học và thống kê (Đối chiếu với mã nguồn)

### 2.1. Tổng hợp khả năng cản âm theo diện tích (`src/lib/quietsky/acoustics.ts`)

**Công thức trong code (`computeAcousticMetrics`):**
Với $n$ cấu kiện vỏ bao che không trùng diện tích, mỗi cấu kiện có diện tích $S_i\ (\text{m}^2)$ và chỉ số cản âm $R_i\ (\text{dB})$:

$$\tau_i = 10^{-R_i / 10}$$

$$R_{\text{total}} = -10 \times \log_{10}\left(\frac{\sum_{i=1}^{n} S_i \cdot 10^{-R_i / 10}}{\sum_{i=1}^{n} S_i}\right)$$

Tỷ lệ đóng góp năng lượng truyền âm qua từng cấu kiện:

$$P_i = \frac{S_i \cdot 10^{-R_i / 10}}{\sum_{j=1}^{n} S_j \cdot 10^{-R_j / 10}} \times 100\%$$

Ước tính mức ồn trong nhà giản lược:

$$L_{\text{indoor, est}} = L_{\text{outdoor}} - R_{\text{total}}$$

**Giải thích dễ hiểu:**
- Âm thanh truyền qua một mặt đứng giống như nước rò qua nhiều mảng tường khác nhau. Chỉ số $R_i$ tính theo thang logarit (dB), nên muốn cộng gộp phải quy đổi về **tỷ lệ năng lượng lọt qua** $\tau_i = 10^{-R_i/10}$, nhân với diện tích $S_i$, cộng tổng năng lượng lọt qua, chia cho tổng diện tích rồi mới đổi ngược về dB.
- Do đó, **tuyệt đối không cộng tuyến tính hay lấy trung bình cộng số dB**.
- Một khe hở rất nhỏ ($0{,}01\ \text{m}^2$, $R = 0\ \text{dB} \Rightarrow \tau = 1$) cho gần như 100% năng lượng âm lọt qua, nên dù diện tích chỉ chiếm $<0{,}1\%$ mặt đứng vẫn có thể chiếm $>60\%$ tổng năng lượng âm truyền vào phòng.

**Đối chiếu tài liệu khoa học:**
- Phù hợp với cơ sở công thức truyền âm tổng hợp của mặt đứng nhiều cấu kiện trong *Applied Sciences* 2020, 10(21), 7434 (`DOI: 10.3390/app10217434`, **mục 2.2, phương trình (4) và (6)**).
- **Khác biệt so với mô hình đầy đủ:** Theo **phương trình (3)** của bài báo *Applied Sciences* 2020 (và chuẩn ISO 12354-3 / ASTM E1332-22), ước tính cách âm mặt đứng thực tế còn phụ thuộc vào độ hấp thụ âm phòng, hình học/diện tích mặt đứng và các hiệu chỉnh truyền âm. Công thức `OutdoorNoise - R_total` trong QuietTwin là bước giản lược bỏ qua các số hạng hiệu chỉnh của phương trình (3), phổ tần 1/3 octave (80–4000 Hz trong OITC), nhiễu xạ góc ($\Delta_{DFL}$) và truyền âm gián tiếp (flanking).

### 2.2. Mức âm tương đương $L_{Aeq}$ (`src/lib/quietsky/noise.ts`)

**Cơ sở tài liệu (*FHWA Noise Measurement Handbook*, FHWA-HEP-18-065, 2018 – trang in 142, trang 159 của PDF, phương trình 16-7):**

$$L_{Aeq,T} = 10 \times \log_{10}\left(\frac{1}{t_2 - t_1}\int_{t_1}^{t_2}\frac{p_A^2(t)}{p_0^2}\,dt\right)$$

**Công thức rời rạc trong code (`calculateLAeq` / `aggregateReadingsSinglePass`):**
QuietSky 360 sử dụng **dạng tổng quát theo trọng số thời lượng** $t_i\ (\text{giây})$ cho $m$ khoảng lấy mẫu có mức tương đương $L_i\ (\text{dB(A)})$:

$$L_{Aeq} = 10 \times \log_{10}\left(\frac{\sum_{i=1}^{m} t_i \cdot 10^{L_i / 10}}{\sum_{i=1}^{m} t_i}\right)$$

**Giải thích dễ hiểu:**
- Vì $10^{L_i/10}$ tỷ lệ với cường độ/năng lượng âm trung bình trong khoảng $t_i$, công thức rời rạc chính là dạng phân đoạn chính xác của tích phân năng lượng trên toàn bộ thời khoảng $T = \sum t_i$.
- Lấy trung bình cộng dB sẽ làm đánh giá thấp nghiêm trọng các khoảng ồn cao (ví dụ 60 dB và 70 dB có trung bình cộng là 65 dB nhưng $L_{Aeq}$ đúng về năng lượng là $67{,}40\ \text{dB}$).

### 2.3. Đối chiếu chênh lệch trước – sau (`src/lib/quietsky/verification.ts`)

$$D_{\text{before}} = L_{\text{outdoor, before}} - L_{\text{indoor, before}}, \qquad D_{\text{after}} = L_{\text{outdoor, after}} - L_{\text{indoor, after}}$$

$$\text{Improvement} = D_{\text{after}} - D_{\text{before}}, \qquad \text{Error} = \left|\text{PredictedImprovement} - \text{Improvement}\right|$$

**Giải thích dễ hiểu:**
- Tiếng ồn ngoài trời thay đổi liên tục theo thời điểm và lưu lượng bay. Nếu chỉ so sánh $L_{\text{indoor}}$ trước và sau sẽ bị sai lệch khi ngày đo sau ồn hơn hoặc yên hơn ngày đo trước. Việc lấy hiệu số trong/ngoài $D$ (tương tự ý niệm mức suy giảm tiếng ồn NLR trong hướng dẫn FAA AC 150/5000-9B ở dạng giản lược) giúp bù trừ phần nào biến thiên nguồn âm bên ngoài.
- Kết quả vẫn cho phép `Improvement < 0` (`relativeStatus: "worsened"`) để phản ánh trung thực khi thi công chưa kín hoặc điều kiện đo bất thường.

---

## 3. Cơ sở toán học của thuật toán tối ưu QuietBudget

### 3.1. Mô hình hóa bài toán (`src/lib/quietsky/budget.ts`)

Cho tập các cấu kiện $c \in \{1, \dots, C\}$, mỗi nhóm xung đột $g \in \{1, \dots, G\}$ gồm các phương án cải tạo loại trừ lẫn nhau, và ngân sách $B \ge 0$. Cần chọn tổ hợp $X$ (mỗi nhóm và mỗi cấu kiện tối đa 1 phương án) thỏa:

$$\sum_{u \in X} \text{cost}(u) \le B$$

sao cho $R_{\text{total}}(X) - R_{\text{total}}(\emptyset)$ lớn nhất; nếu bằng nhau thì tổng chi phí nhỏ nhất.

### 3.2. Biến đổi tương đương sang tổng tuyến tính theo năng lượng

Vì tổng diện tích $S_{\text{total}} = \sum_{c=1}^{C} S_c$ không đổi khi cải tạo, và hàm $f(E) = -10\log_{10}(E / S_{\text{total}})$ **nghịch biến nghiêm ngặt** theo tổng năng lượng truyền âm $E > 0$, nên:

$$\max_{X} R_{\text{total}}(X) \iff \min_{X} E(X)$$

Do mỗi cấu kiện chỉ nâng cấp tối đa 1 lần, mức giảm năng lượng truyền âm khi áp dụng tổ hợp $X$ tách thành tổng cộng tính:

$$E(X) = E_{\text{base}} - \sum_{u \in X} \Delta E(u), \quad \text{với } \Delta E(u) = S_c \cdot \left(10^{-R_{\text{before}}/10} - 10^{-R_{\text{after}}/10}\right) > 0$$

Do đó, bài toán tối ưu phi tuyến theo dB tương đương chính xác với bài toán **Multiple-Choice 0-1 Knapsack** theo hàm mục tiêu $\max \sum_{u \in X} \Delta E(u)$. (Lưu ý: sự tương đương chỉ giữ khi tối ưu theo $\Delta E$; nếu tính bằng tổng dB từng phần sẽ **sai**).

### 3.3. Tính đúng đắn của Branch-and-Bound và giới hạn số ứng viên

- **Cận trên hợp lệ (Admissible Upper Bound):** Với phần đuôi từ nhóm $g$ đến $G-1$, đặt:
  $$U(g) = \sum_{k=g}^{G-1} \max_{u \in \text{group}_k} \Delta E(u)$$
  Vì mỗi nhóm chỉ chọn tối đa 1 phương án, tổng mức giảm năng lượng thực tế từ phần đuôi không bao giờ vượt quá $U(g)$. Khi bộ đệm Top-$K$ ($K=4$) đã đủ 4 phương án và $\Delta E_{\text{current}} + U(g) < \Delta E_{\text{top4}} - \varepsilon$, toàn bộ nhánh con chắc chắn không thể lọt vào Top-4 nên việc cắt nhánh **không bao giờ làm mất nghiệm tối ưu hay Top-3 phương án thay thế**.
- **Phạm vi hiệu lực của chứng minh tối ưu:** Chứng minh tính tối ưu của QuietBudget **chỉ áp dụng khi các giả thiết toán học** (tổng diện tích $S_{\text{total}}$ không đổi, mức giảm năng lượng $\Delta E(u)$ cộng tính độc lập theo cấu kiện) **và điều kiện về giải pháp không xung đột được thỏa mãn, trên tập ứng viên được xét** (tức khi số ứng viên không vượt `maxCandidates`).
- **Giới hạn an toàn `maxCandidates` (mặc định 20):** Bài toán Knapsack tổng quát là NP-hard. Với $N \le 20$ ứng viên (đủ cho mọi căn nhà/phòng học thông thường), thuật toán chạy **chính xác tuyệt đối** trên tập ứng viên được xét trong `< 1 ms` trên bộ benchmark. Nếu người dùng nạp danh mục lớn bất thường ($N > 20$), hệ thống rút gọn trước theo tỷ lệ $\Delta E / \text{cost}$, bật cờ `wasCandidateCapped = true` và **ghi rõ kết quả là xấp xỉ an toàn, không tuyên bố tối ưu tuyệt đối trên toàn bộ tập gốc**.

---

## 4. Bảng nguồn dữ liệu vật liệu, chi phí và đơn vị đo

Toàn bộ các mục dưới đây đã được rà soát đối chiếu trực tiếp với `src/lib/quietsky/data/materials.ts` và `src/lib/quietsky/data/upgrades.ts`:

| Hạng mục | Chỉ số $R$ trong code | Đơn vị $R$ | Đơn giá trong code | Đơn vị giá | Trạng thái xác minh |
|---|---:|---|---:|---|---|
| Tường gạch 10cm / 20cm / vách nhẹ / ốp vách | 42 / 45 / 24 / 52 | dB | 750.000 (ốp vách) | VND/m² | **Giả định (`isAssumed: true`)** – giá nằm trong khung tham khảo nội bộ 600–950k/m², chưa có báo giá khảo sát địa phương. |
| Mái tôn / trần thạch cao / bê tông / trần cách âm | 20 / 30 / 46 / 40 | dB | 950.000 (trần cách âm) | VND/m² | **Giả định (`isAssumed: true`)** – giá nằm trong khung tham khảo nội bộ 800k–1,2 triệu/m², chưa đo kiểm thực tế. |
| Cửa sổ kính đơn / kính dán / kính hộp | 25 / 31 / 35 | dB | 450.000 (gia cố+rèm) / 1.750.000 (kính hộp) | VND/m² | **Giả định (`isAssumed: true`)** – kính hộp nằm trong khung tham khảo nội bộ 1,5–4 triệu/m², chưa xác minh chứng chỉ OITC/STC. |
| Cửa ra vào gỗ rỗng / gia cố gioăng / cửa đặc | 22 / 27 / 32–34 | dB | 350.000 (bộ gioăng) / 2.200.000 (cửa đặc) | VND / VND/m² | **Giả định (`isAssumed: true`)** – minh họa cho vòng sơ khảo. |
| Khe hở / bịt khe silicone / gioăng EPDM | 0 / 45 / 46 | dB | 150.000 / 250.000 | VND (cố định) | **Giả định (`isAssumed: true`)** – riêng khe hở $R = 0\ \text{dB}$ ($\tau = 1$) là giả định lý thuyết cho lỗ hở xuyên suốt; giá gioăng nằm trong khung 100–200k của nhóm. |
| Diện tích cấu kiện (`areaSqm`) | > 0 | m² | — | — | Người dùng nhập hoặc dùng kịch bản mẫu (`demo-scenarios.ts`). |
| Thời lượng lấy mẫu (`durationSeconds`) | 900 (mặc định) | giây | — | — | 15 phút/mẫu trong tập mô phỏng 2.688 mẫu (`dataSource: "simulated"`). |
| Mức âm (`laeqDb`, `lmaxDb`, `outdoorNoiseDb`) | ≥ 0 | dB(A) | — | — | Toàn bộ số liệu mẫu ở vòng sơ khảo mang nhãn `simulated`. |

---

## 5. Danh mục tài liệu tham khảo & Trạng thái xác minh

| # | Tên tài liệu | Tổ chức phát hành / Tác giả | Năm | Đường dẫn | Mức độ xác minh & Phạm vi tham khảo |
|---|---|---|---:|---|---|
| 1 | *Hassan_SoundReduction.pdf* (tài liệu giảng dạy khóa học VTAN01 về cách âm không khí & kết cấu ghép) | Division of Engineering Acoustics (Teknisk Akustik), Lund University (LTH), Thụy Điển | 2018 | [akustik.lth.se/.../Hassan_SoundReduction.pdf](https://www.akustik.lth.se/fileadmin/tekniskakustik/education/2018_VTAN01/Hassan_SoundReduction.pdf) | **Đường dẫn PDF hiện chuyển hướng và chưa xác minh được toàn văn** – chỉ ghi nhận tham khảo tên tài liệu, không trích dẫn phương trình trực tiếp từ file này. |
| 2 | *Evaluation Method for Façade Acoustic Insulation for a Corner Room: Discussion on the Results Obtained as a Function of the Source Position* | Nicola Granzotto, Edoardo Alessio Piana – Tạp chí *Applied Sciences* (MDPI), 10(21), 7434 | 2020 | [doi.org/10.3390/app10217434](https://doi.org/10.3390/app10217434) | **Đã xác minh:** **Mục 2.2, phương trình (4) và (6)** làm cơ sở cho công thức truyền âm tổng hợp; **phương trình (3)** dùng để giải thích giới hạn của mô hình giản lược QuietTwin (chưa tính đủ hiệu chỉnh hấp thụ phòng, vị trí nguồn âm và nhiễu xạ góc $\Delta_{DFL}$). |
| 3 | *FHWA Noise Measurement Handbook* (Mã báo cáo **FHWA-HEP-18-065**) | Federal Highway Administration (FHWA), Bộ Giao thông Vận tải Hoa Kỳ (U.S. DOT) | 2018 (06/2018) | [fhwa.dot.gov/.../handbook.cfm](https://www.fhwa.dot.gov/Environment/noise/measurement/handbook.cfm) | **Đã xác minh:** **Trang in 142 (trang 159 của PDF), phương trình 16-7**. Công thức trong QuietSky 360 (`calculateLAeq`) là **dạng tổng quát theo trọng số thời lượng** $t_i$. |
| 4 | *Advisory Circular (AC) 150/5000-9B: Guidelines for Sound Insulation of Structures Exposed to Aircraft Noise* | Federal Aviation Administration (FAA), Hoa Kỳ | 2022 (08/06/2022) | [faa.gov/.../150-5000-9B-Sound-Insulation-2022.pdf](https://www.faa.gov/documentLibrary/media/Advisory_Circular/150-5000-9B-Sound-Insulation-2022.pdf) | **Đã xác minh tên, số hiệu, ngày ban hành và phạm vi**: hướng dẫn chương trình cách âm công trình (nhà ở, trường học) chịu tiếng ồn máy bay, đánh giá NLR và yêu cầu thông gió. **Chưa đọc trực tiếp số trang/mục trong PDF.** QuietSky 360 **không** tuyên bố đạt chuẩn FAA. |
| 5 | *ASTM E1332-22: Standard Classification for Rating Outdoor-Indoor Sound Attenuation* | ASTM International | 2022 | [store.astm.org/e1332-22.html](https://store.astm.org/e1332-22.html) | **Đã xác minh tên tiêu chuẩn, tổ chức và định nghĩa chỉ số OITC** (dải tần 1/3 octave 80–4000 Hz cho tiếng ồn giao thông & máy bay). **Chưa truy cập toàn văn (tài liệu bản quyền trả phí).** QuietSky 360 **không** tuyên bố đạt chuẩn ASTM E1332-22. |

---

## 6. Giới hạn của mô hình

1. **Giới hạn của QuietTwin:**
   - Chỉ sử dụng một chỉ số đơn $R_i$ giả định cho mỗi cấu kiện, **chưa phân tách theo dải tần 1/3 octave (80–4000 Hz như ASTM E1332-22 OITC)**, trong khi tiếng ồn máy bay có năng lượng lớn ở tần số thấp.
   - Công thức `OutdoorNoise - R_total` chưa tính thể tích phòng, thời gian vang / tổng độ hấp thụ âm bề mặt trong phòng, góc tới nguồn âm, nhiễu xạ góc (như *Applied Sciences* 2020 chỉ ra) và truyền âm gián tiếp (flanking transmission).
   - Không thay thế khảo sát kỹ thuật công trình hay chứng nhận cách âm.
2. **Giới hạn của QuietBudget:**
   - Kết quả phụ thuộc trực tiếp vào độ chính xác của đơn giá và chỉ số $R_{\text{after}}$ đầu vào (hiện đang là dữ liệu giả định).
   - Khi số ứng viên vượt `maxCandidates = 20`, thuật toán chuyển sang rút gọn ứng viên (xấp xỉ an toàn) thay vì tối ưu tuyệt đối trên toàn tập gốc.
   - Các biện pháp sinh hoạt 0 đồng không gắn con số giảm dB thiếu căn cứ.
3. **Giới hạn của QuietVerify:**
   - Chỉ hợp lệ khi phép đo trước và sau có cùng phương pháp, cùng vị trí đặt cảm biến và điều kiện thời tiết/nguồn ồn tương đương.
   - Vòng sơ khảo chỉ chạy kịch bản mô phỏng (`simulated`), chưa có dữ liệu đo thực tế từ thiết bị.
4. **Giới hạn của QuietMap / QuietLive / QuietTime & QuietFlight:**
   - 4 trạm mẫu, 2.688 mẫu tiếng ồn và 26 chuyến bay hoàn toàn là mô phỏng (`simulated`).
   - Bảng màu (55 / 65 / 75 dB) là ngưỡng trực quan hóa do nhóm đề xuất, **không phải kết luận vi phạm quy chuẩn tiếng ồn hàng không**.
   - Không thể suy ra vùng phơi nhiễm thực từ 4 trạm giả lập hoặc quy đổi tuyến tính số chuyến bay thành mức dB.

---

## 7. Kế hoạch kiểm chứng bằng QuietBox sau vòng sơ khảo

Sau khi vượt qua vòng sơ khảo, nhóm sẽ chuyển từ *kiểm thử phần mềm* sang *kiểm chứng khoa học thực nghiệm* theo 5 bước:

1. **Chế tạo & hoàn thiện phần cứng (1–2 bộ QuietBox):** ESP32 DevKit V1 + micro MEMS INMP441, xử lý mức âm $L_{Aeq}$ trực tiếp trên thiết bị (không lưu bản ghi âm để bảo vệ quyền riêng tư), bổ sung vỏ che mưa và mút chắn gió.
2. **Hiệu chuẩn đối chiếu:** Đặt QuietBox song song với máy đo mức âm chuẩn (Sound Level Meter Class 1 hoặc Class 2 đã kiểm định) trong nhiều mức ồn khác nhau để xác định sai số hệ thống và hàm hiệu chỉnh.
3. **Thử nghiệm có kiểm soát (Trước – Sau cải tạo):** Chọn 1–2 phòng thực tế (ưu tiên hạng mục chi phí thấp như dán gioăng/bịt khe cửa), đo đồng thời trong nhà và ngoài nhà bằng 2 bộ QuietBox trong điều kiện thời tiết không mưa gió (`qualityFlag = "valid"`), gắn nhãn `dataSource: "experimental"` và mã `deviceId`.
4. **Đối chiếu mô hình bằng QuietVerify:** Đưa số đo thực nghiệm vào `verifyImprovement()` để tính độ lệch thực tế so với dự báo QuietBudget, từ đó tinh chỉnh lại bộ tham số vật liệu thực tế thay cho các giá trị `isAssumed: true`.
5. **Khảo sát báo giá địa phương:** Thu thập ít nhất 2–3 báo giá thực tế tại Long Thành / Biên Hòa cho gioăng cửa, kính hộp, vách và trần cách âm (kèm chi phí nhân công).

---

## 8. Bộ câu hỏi phản biện & gợi ý trả lời cho Trúc

1. **Giám khảo: "Tại sao nhóm lại chọn công thức $-\mathbf{10\log_{10}(\sum S_i 10^{-R_i/10} / \sum S_i)}$ mà không lấy trung bình cộng dB?"**
   - *Trả lời:* Vì decibel là thang logarit của tỷ số năng lượng. Khi âm thanh đi qua tường, cửa sổ và khe hở song song, đại lượng cộng được về mặt vật lý là **năng lượng âm truyền qua** ($S_i \cdot 10^{-R_i/10}$), không phải số dB. Nếu lấy trung bình cộng dB sẽ bỏ sót hiệu ứng "lỗ rò âm học" của khe hở rất nhỏ.

2. **Giám khảo: "Số liệu tiếng ồn 2.688 mẫu và chỉ số vật liệu của nhóm có phải đo thật không? Dự án có đạt chuẩn FAA hay ASTM không?"**
   - *Trả lời:* Không ạ. Nhóm công khai minh bạch ngay trên giao diện và trong mã nguồn: toàn bộ dữ liệu tiếng ồn, lịch bay vòng sơ khảo mang nhãn `simulated`, còn thông số vật liệu/đơn giá đều gắn cờ `isAssumed: true`. Dự án **không khẳng định đạt chuẩn FAA hay ASTM**; nhóm tham khảo nguyên lý từ FHWA, FAA AC 150/5000-9B và ASTM E1332-22 để thiết kế mô hình giản lược đúng hướng vật lý và chỉ rõ những yếu tố cần nâng cấp sau sơ khảo (như phổ tần thấp OITC và đo kiểm QuietBox).

3. **Giám khảo: "37 bài kiểm thử đều pass nghĩa là thuật toán đã được kiểm chứng khoa học đúng ngoài thực tế chưa?"**
   - *Trả lời:* Chưa ạ. 37 bài kiểm thử là **kiểm thử phần mềm (software verification)** — chứng minh code thực hiện đúng công thức toán học, không vượt ngân sách, không chọn giải pháp xung đột và khớp với duyệt toàn bộ. Còn **kiểm chứng khoa học thực nghiệm (experimental validation)** ngoài thực địa sẽ được thực hiện sau sơ khảo bằng thiết bị QuietBox đã hiệu chuẩn.

4. **Giám khảo: "Thuật toán QuietBudget có dùng tham lam không? Nếu số giải pháp nhiều lên có bị treo trình duyệt không?"**
   - *Trả lời:* Không dùng tham lam ạ, vì hàm mục tiêu $R_{\text{total}}$ phi tuyến theo tổ hợp. Nhóm chứng minh tối đa hóa $R_{\text{total}}$ tương đương tối đa hóa tổng độ giảm năng lượng truyền âm $\sum \Delta E(u_i)$, từ đó dùng thuật toán **Branch-and-Bound chính xác** với cận trên hợp lệ và chỉ giữ Top-4 phương án. Kết quả đo thực tế trên 20 ứng viên chạy dưới `0,4 ms`. Ngoài ra có giới hạn an toàn `maxCandidates = 20` để không bao giờ làm treo trình duyệt, và nếu vượt ngưỡng sẽ thông báo rõ là kết quả xấp xỉ an toàn.

5. **Giám khảo: "Bịt kín khe hở để cách âm có gây ngạt khí hoặc nguy hiểm cháy nổ không?"**
   - *Trả lời:* Đây là lưu ý an toàn bắt buộc nhóm tham khảo cả từ nguyên lý thông gió trong hướng dẫn cách âm công trình (FAA AC 150/5000-9B). Trong mã nguồn (`upgrades.ts`, `recommendations.ts`, `acoustics.ts`), mọi giải pháp bịt khe đều chỉ áp dụng cho khe hở ngoài ý muốn quanh khung cửa và luôn kèm cảnh báo **tuyệt đối không bịt kín lỗ thông gió bắt buộc, lối thoát hiểm hoặc đường thoát khí của bếp gas/máy nước nóng gas**.
