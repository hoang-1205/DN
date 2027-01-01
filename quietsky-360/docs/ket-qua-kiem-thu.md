# Kết quả kiểm thử QuietSky 360

Ngày kiểm: 01/01/2027. Mã nguồn: nhánh `hoang` sau khi gộp `nhu` (af3c24d) cộng các sửa đổi trong cùng commit với file này.

Cách kiểm:

- **Trình duyệt**: `scripts/check-revisions.mjs` trên bản build production, Edge, rộng 375, 768 và 1440 px. Đồng hồ giả lập 09:06 ngày 31/12/2026 giờ Việt Nam, máy đặt múi giờ Los Angeles. Thời tiết và lỗi API trong kịch bản này là dữ liệu giả lập.
- **Kiểm thử mã**: 25 ca giao diện, 13 ca backend, 5 ca adapter, 37 ca lõi, đều đạt.
- **Supabase thật**: gọi API khi chưa đăng nhập, và chạy SQL với 3 người dùng thử trong một giao dịch được huỷ (không để lại dữ liệu).

"Chưa kiểm" nghĩa là chưa có bằng chứng, không phải là đã hỏng.

## 10 chức năng

| Chức năng | Bước tái hiện | Mong đợi | Thực tế | Kết quả | Người xử lý |
|---|---|---|---|---|---|
| QuietMap | Trang chủ, bấm trạm Trường học Lộc An, bấm Xem chi tiết | Cửa sổ có LAeq, giờ mẫu, hai nút; trang sau giữ khu | Hiện 67 dBA, "LAeq từ 9h đến 10h, mẫu ngày 31/12/2026", đủ hai nút, khu được giữ | Đạt | Như |
| QuietWeather | Giả lập mưa 2 mm, gió 22 km/h; sau đó cho API trả lỗi 503 | Cảnh báo, nguồn, giờ cập nhật; khi lỗi báo thiếu dữ liệu | Hiện đủ cảnh báo, nguồn Open-Meteo và giờ; khi lỗi báo chưa có dữ liệu. API thật cũng trả số | Đạt | Hoàng, Như |
| QuietLive | Theo dõi, bấm Thử ngắt trạm Bình Sơn rồi Nối lại | Nhãn phát lại cạnh mức ồn; quá 5 phút báo mất kết nối, đánh dấu số cũ | Đúng nhãn; báo "Mất kết nối", "Số cũ, gửi lần cuối lúc 09:00"; nối lại trở về bình thường | Đạt | Trúc, Như |
| QuietTime | Theo dõi, chọn 01/01/2030, rồi 30/12/2026 | Ngày không có mẫu báo "Chưa có dữ liệu"; mẫu đúng 65 dBA được đếm; giờ Việt Nam | Báo đúng; máy ở múi giờ Los Angeles vẫn hiện 9h; 3 mẫu biên 65 dBA được đếm ở mọi chế độ xem (kiểm thử mã) | Đạt | Như, Trúc |
| QuietFlight | Lịch bay, Bình Sơn, 31/12/2026 | 06:00 (58,16 dBA, 1 chuyến) yên hơn 09:00 (69,09 dBA, 0 chuyến); ngày đồng bộ | 6h nằm trong nhóm giờ yên, 9h thì không; số chuyến hiện riêng; ngày chọn ở Theo dõi được giữ | Đạt | Trúc, Như |
| QuietTwin | Giải pháp, nhập khe 250 cm², mở ví dụ mẫu, cuối cùng bấm Làm lại từ đầu | R ban đầu 28,58 dB, khe hở lọt ồn nhiều nhất; làm lại đưa mọi thứ về mặc định | Hiện 28,6 dB, khe hở nhiều nhất; khu, mái và ngân sách về mặc định | Đạt | Như, Trúc |
| QuietBudget | Ví dụ mẫu với 5 triệu, rồi 0 đồng | Tổng 3.650.000đ, dư 1.350.000đ, R tăng 12,4 dB; 0 đồng chỉ gợi ý mẹo | Đúng cả ba số; 0 đồng không gợi ý việc tốn tiền. Mức 0, 500 nghìn, 5 triệu, 10 triệu không vượt ngân sách (kiểm thử mã) | Đạt | Trúc, Như |
| QuietVerify | Nhập 75/53/75/45, rồi để trống, số âm, 60; đổi ngân sách | Cải thiện 8 dB; ô sai báo lỗi; xấu đi báo kém đi; dự tính tính lại | 8 dB; báo lỗi khi trống và khi âm; "kém đi 7 dB"; dự tính đổi theo ngân sách | Đạt | Trúc |
| QuietVoice | Mở Phản ánh khi chưa đăng nhập; cho API tổng hợp trả lỗi; SQL 3 người gửi | Phân biệt rỗng với lỗi; 5 lần/ngày; người khác không đọc được; đủ 3 người mới hiện tổng | Hai câu báo khác nhau; bản nháp còn nguyên; cơ sở dữ liệu thật chỉ cho mỗi người thấy tin của mình; 1 và 2 người thì ẩn, 3 người thì hiện 3 | Đạt ở tầng dữ liệu; **chưa kiểm** gửi bằng tài khoản thật trên web | Hoàng |
| QuietAccount | SQL tạo hồ sơ trường học và người dân; gọi API khi chưa đăng nhập | Hồ sơ đúng loại và khu; API riêng tư trả 401 | Đúng loại và khu; `/api/me`, `/api/homes`, `/api/reflections` trả 401; không xoá được nhà của người khác | Đạt ở tầng dữ liệu; **chưa kiểm** đăng ký, email xác nhận, giữ phiên, đăng xuất | Hoàng |

## Lỗi tìm thấy và đã sửa

| Lỗi | Bước tái hiện | Cách sửa |
|---|---|---|
| Ô Ngày ở Theo dõi và Lịch bay bị cắt mép phải trên điện thoại | Mở ở 375 px | Xếp mỗi ô một hàng dưới 768 px (`Trang.module.scss`) |
| Ô "Số cm² hở" chỉ hiện "10" thay vì "100" | Giải pháp ở 375 px, bật Chữ to | Đặt bề rộng tối thiểu cho cột số (`TrangGiaiPhap.module.scss`) |
| Kịch bản kiểm tra không thấy ô bị cắt | `overflow-x: clip` làm `scrollWidth` luôn bằng bề rộng màn hình | Đo vị trí từng ô, nút và tiêu đề |
| ESLint 10 ngoài khoảng hỗ trợ của 3 plugin trong `eslint-config-next` | `npm ls eslint` báo `invalid` | Dùng ESLint 9.39; `npm ls eslint` hết lỗi, kiểm thử lại đều đạt |

## Đối chiếu 22 mục

| Mục | Tình trạng | Ghi chú |
|---|---|---|
| 01–11 | Đạt | Xem bảng chức năng. Mục 04 được thử bằng nút ngắt trạm, không phải chờ đủ 5 phút |
| 12 | Đạt một phần | Giá và hệ số lấy từ một danh mục chung, có ghi là giả định. Bảng giá trên web chưa ghi việc nào thuộc kịch bản chuẩn, việc nào là mở rộng (vách, trần) |
| 13–14 | Đạt | |
| 15 | Đạt | Tổng hợp theo khu đã thử trên Supabase thật |
| 16 | Còn thiếu | Cần gửi thử trên web bằng tài khoản thật. Quyền riêng tư đạt trên Supabase thật; giới hạn 5 lần/ngày đã đạt khi chạy `rls.sql` ở phiên trước |
| 17 | Còn thiếu | Cần người thật đăng ký, bấm email xác nhận, đăng nhập và đăng xuất |
| 18 | Còn thiếu | Cần lưu và mở lại hồ sơ bằng hai tài khoản. Quyền theo chủ sở hữu đạt ở tầng dữ liệu |
| 19 | Đạt | 7 trang, 3 bề rộng, chữ thường và chữ to. Chưa thử trên điện thoại thật |
| 20 | Đạt | `npm audit` báo 0 cảnh báo ở `quietsky-360` và `LamVc`; 3 cảnh báo cũ không còn xuất hiện. Không dùng `npm audit fix --force` |
| 21 | Đạt một phần | Còn phần cần đăng nhập của QuietVoice và QuietAccount |
| 22 | Còn thiếu | Bản dựng production đạt. Chưa triển khai Vercel, chờ nhóm thống nhất |

Điểm cần nhóm quyết: dải nhãn đầu trang luôn ghi "ngày 31/12/2026", kể cả khi người dùng chọn xem ngày khác.
