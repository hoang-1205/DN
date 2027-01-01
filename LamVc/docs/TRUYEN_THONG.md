# Video dự phòng và xử lý góp ý

## Kịch bản video bản khung, 45–60 giây

Không trình bày bản khung như website đã hoàn tất. Nhãn “Dữ liệu mô phỏng” phải luôn thấy được. Không sử dụng nhạc chưa được cấp phép.

| Thời gian | Thao tác | Chữ / lời giới thiệu |
|---|---|---|
| 0–8s | Trang chủ, chọn Bình Sơn | QuietSky 360 — xem thử thông tin tiếng ồn quanh Long Thành. Bản khung tích hợp, dữ liệu mô phỏng. |
| 8–16s | Theo dõi, chọn Lộc An | Trạm cũ hơn 5 phút được đánh dấu mất kết nối; không coi số cũ là dữ liệu hiện tại. |
| 16–26s | Giải pháp, nhập ngân sách, xem dữ liệu bàn giao | Một hồ sơ dùng chung cho QuietTwin, QuietBudget và QuietVerify. Bản này đang chờ ghép thuật toán của Trúc. |
| 26–36s | Phản ánh, kiểm tra biểu mẫu | Phản ánh là cảm nhận chủ quan. Khi kết nối thật: đăng nhập, tối đa 5 lượt/ngày, chỉ công khai tổng hợp đã duyệt. |
| 36–45s | Đăng nhập, quay về Trang chủ | Supabase Auth và phân quyền đã có mã nguồn; bản xem thử offline không đăng nhập hoặc gửi dữ liệu thật. |
| 45–55s | Màn hình kết | Chưa có phép đo thực nghiệm. Hoàn thiện ghép nhóm và triển khai trước khi phát hành bản chính thức. |

Sau khi có bản hoàn chỉnh, quay lại video 30–60 giây với thuật toán chạy thật, tài khoản demo và link đã kiểm tra. Không quay email/mật khẩu, dashboard chứa key hoặc dữ liệu cá nhân. Video hiện chưa được ghi nếu môi trường không mở được trình duyệt; xem trạng thái trong BAN_GIAO.

## Ghi nhận góp ý Facebook (chưa đăng/trả lời thay nhóm)

Hoàng phụ trách trả lời sau khi bài được Trúc đăng. Không tự đăng hoặc nhắn khi chưa có yêu cầu cụ thể. Ghi góp ý đã ẩn danh vào `gop_y.csv`, không chép tên, link hồ sơ hoặc địa chỉ người phản hồi.

- Hỏi số liệu thật: “Bản hiện tại dùng dữ liệu mô phỏng để trình diễn quy trình. Nhóm chưa có phép đo thực nghiệm tại nhà dân.”
- Hỏi hiệu quả cách âm: “Kết quả là ước tính giản lược; hiệu quả thực tế phụ thuộc vật liệu, cấu kiện và thi công. Cần khảo sát, không bịt lỗ thông gió bắt buộc.”
- Phản ánh lỗi: “Cảm ơn bạn. Bạn có thể mô tả trang và thao tác gặp lỗi, không gửi mật khẩu hoặc thông tin cá nhân. Nhóm sẽ kiểm tra.”
- Hỏi quyền riêng tư: “Nội dung phản ánh chỉ chủ tài khoản xem lại; bên ngoài chỉ thấy số lượng theo khu khi đã qua duyệt và đủ điều kiện tổng hợp.”

Phân loại góp ý: UI → Như; công thức/dữ liệu → Trúc; Auth/API/quyền/triển khai → Hoàng. Lỗi chặn gửi, lộ dữ liệu hoặc số liệu bị gắn nhãn sai cần xử lý trước phát hành. Chỉ ghi “đã sửa” sau kiểm thử.
