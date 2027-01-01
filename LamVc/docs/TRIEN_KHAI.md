# Cấu hình và triển khai

## 1. GitHub

Repo đã được người dùng chỉ định: https://github.com/hoang-1205/DN.git. Môi trường local không phân giải được github.com nên chưa đọc được nhánh/nội dung repo, chưa push, chưa mời thành viên. Không giả định repo trống.

Trên máy có kết nối: clone repo sang thư mục riêng; đọc README/AGENTS.md trước. Tạo nhánh `hoang` từ nhánh nhóm chốt (nếu nhánh đã có, checkout và kiểm tra). Chép phần này vào vị trí thống nhất sau khi so sánh file; không chép đè code Như/Trúc. Nếu cả nhóm dùng root dự án, ghép `src/core`, `src/shared`, `supabase`, các dependency và route có chọn lọc. Nếu giữ thư mục `LamVc`, Vercel Root Directory đặt `LamVc`.

Tạo PR từ `hoang` vào nhánh tích hợp, không sửa thẳng main. Nhờ Như và Trúc mở thử trước khi merge. Chưa có GitHub username của hai bạn để mời; người có quyền repo vào Settings → Collaborators khi có đúng tài khoản và được yêu cầu gửi lời mời.

## 2. Supabase

1. Tạo/chọn project dùng riêng cho demo. Đối với project có bảng cũ, phải đối chiếu schema trước; migration này dành cho project mới, không chạy lặp.
2. Trong SQL Editor chạy `supabase/migrations/001_quietsky.sql`. Không đưa connection string hoặc secret lên GitHub.
3. Auth: bật email/password, bật xác nhận email, đặt mật khẩu tối thiểu 12 ký tự. Đặt Site URL bằng domain Vercel chính thức, thêm redirect URL chính xác `/dang-nhap` và local `http://localhost:3000/dang-nhap`. Không thêm wildcard không cần thiết.
4. Copy project URL + publishable key vào hai biến `NEXT_PUBLIC_SUPABASE_*` ở `.env.local` và Vercel. Nếu project cũ chỉ có anon key, dùng anon key ở cùng biến publishable key. Không dùng `service_role`.
5. Chạy `supabase/tests/rls.sql` trên **project test mới** trước, không chạy trên dữ liệu thật. Script tạo 2 người dùng test rồi rollback. Nếu có lỗi, rollback transaction trước khi sửa. Script chưa được chạy trong môi trường hiện tại vì chưa có Supabase/psql.
6. Tạo tài khoản demo qua chính trang Đăng ký, xác nhận email. Mật khẩu demo được nhóm quản lý riêng, không hardcode hoặc tự lưu mật khẩu. Không có tài khoản demo mặc định giả thành đăng nhập thật.
7. Kiểm thử bằng hai tài khoản riêng A/B. Dùng trang `/phan-anh` và API để xác nhận A không xem hồ sơ/phản ánh B, khách không ghi được. Gửi 5 lần thành công, lần thứ 6 nhận 429; thử nhiều request đồng thời trên project test. Hạn mức tính ngày theo Asia/Ho_Chi_Minh, không dựa đồng hồ client.

## 3. Duyệt phản ánh

Vòng này không có giao diện admin hoặc quyền quản lý tự đăng ký. Người quản lý project có thể duyệt trong Supabase Table Editor sau khi kiểm tra nội dung. Chỉ sửa `status` của đúng phản ánh thành `approved` hoặc `rejected`. Không công khai nội dung nguyên văn. `reflection_summary` được trigger cập nhật; chỉ hiện khi ít nhất 3 user khác nhau có phản ánh đã duyệt. Đây là giảm lộ thông tin qua nhóm nhỏ, không tuyên bố ẩn danh tuyệt đối.

Người dùng không có quyền update/delete phản ánh, không sửa được status, thời gian tạo hoặc snapshot. Bảng quota là private; xóa phản ánh không hoàn hạn mức. Database dùng quyền user JWT và RLS, server không có key bỏ qua RLS.

## 4. Vercel

Sau khi mạng hoạt động: `npm install`, `npm run typecheck`, `npm test`, `npm run build`. Xử lý lỗi và commit lockfile trước triển khai. Import repo GitHub vào Vercel, framework Next.js, Root Directory theo cấu trúc đã ghép. Node.js 22.x, build `npm run build`; dùng `npm ci` khi lockfile đã có. Thiết lập hai biến public Supabase và redeploy sau mỗi thay đổi biến public.

Sau deploy kiểm tra domain bằng trình duyệt riêng: 7 trang, redirect email, tài khoản A/B, gửi phản ánh, lưu hồ sơ, Open-Meteo timeout, nhãn mô phỏng, mobile. `/api/health` chỉ báo cấu hình đã hiện diện, **không chứng minh kết nối DB hay migration đã đúng**. Chốt bản ổn định, gắn tag sau kiểm thử. Nếu lỗi, dùng rollback deployment trước; không chạy lại migration làm phương án rollback.

## 5. Bàn giao

Điền sau khi thực sự có kết quả: URL web, URL PR/commit, tên project Supabase, ngày kiểm thử, người thử, lỗi còn tồn tại, link video bản hoàn chỉnh. Không điền link phỏng đoán. Giữ bản xem thử local và video bản khung làm dự phòng có nhãn rõ.

## Nguồn kỹ thuật đã tham khảo

- Supabase xác thực user: https://supabase.com/docs/reference/javascript/auth-getuser
- Supabase quản lý profile: https://supabase.com/docs/guides/auth/managing-user-data
- Supabase RLS: https://supabase.com/docs/guides/database/postgres/row-level-security
- Next.js: https://nextjs.org/docs/app/getting-started/installation
- Open-Meteo: https://open-meteo.com/en/docs

Auth browser dùng SDK chuẩn để quản lý phiên và refresh. API xác minh access token qua Auth server trước mỗi truy cập riêng tư; không chỉ đọc token từ local storage để tin người dùng. Dùng Bearer Authorization, không có endpoint ghi dựa vào cookie. Không tự xây mật mã/mật khẩu.
