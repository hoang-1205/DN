# Phiếu khảo sát QuietSky 360

Mục tiêu tuyển 30–50 người; chưa có người trả lời thực tế. Thời gian khoảng 3 phút. Dùng sau khi bản web hoàn thành. Không thu tên, email, số điện thoại, địa chỉ nhà hoặc vị trí chính xác. Người tham gia có thể bỏ qua hoặc dừng bất kỳ lúc nào. Phản hồi chỉ phục vụ đánh giá ý tưởng, không chứng minh mức phơi nhiễm thực tế.

Lời giới thiệu: “QuietSky 360 đang là bản thử nghiệm dùng dữ liệu mô phỏng. Nhóm muốn tìm hiểu mức dễ dùng và tính hữu ích của sản phẩm. Bạn có đồng ý tham gia khảo sát tự nguyện, ẩn danh không?” Nếu không, kết thúc.

1. Bạn thuộc nhóm nào? Người dân / Giáo viên hoặc nhân viên trường / Sinh viên, học sinh / Khác / Không muốn trả lời.
2. Khu vực bạn muốn tìm hiểu? Bình Sơn / Long Phước / Lộc An / Khu khác / Không muốn trả lời. Đây là khu quan tâm, không bắt buộc là nơi ở.
3. Trong 7 ngày qua, bạn cảm thấy tiếng ồn ảnh hưởng sinh hoạt ở mức nào? 1 Không ảnh hưởng – 5 Rất nhiều / Không rõ.
4. Bạn đã từng tìm giải pháp giảm ồn chưa? Chưa / Đã tìm hiểu / Đã thực hiện / Không muốn trả lời.
5. Sau khi xem thử, bạn có hiểu số liệu trên web là mô phỏng, chưa phải đo thực tế không? Có / Không / Chưa chắc.
6. Hãy thử chọn khu, mở Giải pháp, xem phương án theo ngân sách và mở Phản ánh. Bạn hoàn thành được bao nhiêu bước? 0 / 1 / 2 / 3 / 4 / Không thử. Chỉ triển khai câu này khi đã ghép đủ chức năng; không dùng bản khung để đánh giá thuật toán.
7. Mức dễ sử dụng? 1 Rất khó – 5 Rất dễ / Chưa thử.
8. Mức hữu ích với nhu cầu của bạn? 1 Không hữu ích – 5 Rất hữu ích / Chưa rõ.
9. Bạn quan tâm chức năng nào nhất? Bản đồ / Theo dõi / Lịch mô phỏng / Giải pháp theo ngân sách / Phản ánh. Chọn một.
10. Khoảng ngân sách bạn muốn xem thử? 0 đồng / Dưới 500 nghìn / 500 nghìn–2 triệu / Trên 2–10 triệu / Trên 10 triệu / Không muốn trả lời.
11. Bạn có muốn dùng thử phiên bản tiếp theo? Có / Có thể / Không.
12. Điều gì cần cải thiện? Văn bản tùy chọn, tối đa 500 ký tự. Nhắc lại không nhập thông tin định danh.

## Cách triển khai và tổng hợp

Có sẵn `khao_sat.html`: mở trực tiếp bằng trình duyệt, điền tự nguyện và xuất một file CSV trên máy. Form này không gửi lên mạng. Không dùng nội dung ví dụ kiểm thử như phản hồi thật. Khi thu nhiều file, gom các dòng dữ liệu vào `khao_sat.csv`, giữ một hàng tiêu đề. Có thể chuyển các câu hỏi này sang Google Forms nếu nhóm muốn thu online.

Tạo form trong tài khoản nhóm, tắt thu email và yêu cầu đăng nhập. Thử bằng cửa sổ chưa đăng nhập trước khi phát. Không tự điền thay người tham gia. Phát cho nhiều nhóm, ghi rõ đây là mẫu thuận tiện, không đại diện toàn bộ cư dân.

Nhập dữ liệu ẩn danh vào `khao_sat.csv`; trường `response_id` là số thứ tự. Không điền hàng mô phỏng. Chỉ nhận `consent=yes`, loại trùng khi có căn cứ, báo số bị loại và lý do. Tỷ lệ hiểu nhãn = số “Có” ở câu 5 / số câu 5 hợp lệ. Trung bình dễ dùng/hữu ích chỉ tính đáp án số 1–5; không biến “Chưa thử” thành 0. Báo cả số mẫu từng câu và phân bố, không chỉ trung bình. Mục tiêu 30–50 là kế hoạch, không ghi thành kết quả đã đạt.

Chạy `node scripts/summarize-survey.mjs docs/khao_sat.csv` để in bảng tổng hợp. Script hỗ trợ CSV xuất từ bảng mẫu, bao gồm trường chứa dấu phẩy và xuống dòng trong dấu ngoặc kép.
