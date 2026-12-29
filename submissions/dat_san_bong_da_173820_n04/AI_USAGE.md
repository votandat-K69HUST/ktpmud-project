# Khai Báo Sử Dụng Công Cụ AI (`AI_USAGE.md`)

> **Học phần:** Kỹ thuật Phần mềm Ứng dụng (`ET3260`) — Nhóm `173820_n04` (`CS-18`: `dat_san_bong_da` — Soccer Booker)  
> **Phạm vi tuân thủ:** Mục VII của *Đánh Giá Cuối Kỳ Đồ Án v2.0.0* — khai báo minh bạch mọi công cụ AI đã dùng, không đưa thông tin nhạy cảm/PII/secret vào prompt, và xác nhận thành viên chịu trách nhiệm học thuật cuối cùng cho từng hạng mục.

---

## 1. Danh mục công cụ & mô hình AI đã sử dụng

| Công cụ / Nền tảng | Nhà cung cấp | Mô hình / Phiên bản | Mục đích sử dụng chính |
|---|---|---|---|
| **Antigravity CLI / IDE Agent** | Google DeepMind | Gemini 4 (Neon / Hydrogen) | Hỗ trợ phân tích kiến trúc, sinh/chỉnh sửa mã TypeScript–React & Express/PostgreSQL, viết test tự động Vitest/Supertest, biên dịch slide LaTeX Beamer, rà soát bảo mật & tài liệu |
| **ChatGPT (Web)** | OpenAI | GPT-4o / GPT-5 | Tham khảo chuẩn đặc tả SRS (IEEE 830), câu hỏi khảo sát SUS/CSAT/NPS và rà soát ngữ pháp tiếng Việt |

---

## 2. Nhật ký sử dụng AI chi tiết theo giai đoạn & thành viên

| Thời điểm | Thành viên (Mã vai trò) | Nhiệm vụ được AI hỗ trợ | Mô tả prompt trọng tâm (đã lọc PII/secret) | Đầu ra giữ lại / sửa đổi / loại bỏ | Cách kiểm chứng | Người chịu trách nhiệm cuối |
|---|---|---|---|---|---|---|
| Tuần 11–12 (`24–26/11/2026`) | Thành viên 1 (`173820_n04_tv1` — Nhóm trưởng / Kiến trúc) | Khởi tạo Frontend React 19 + Vite 8 (`HashRouter`, `React.lazy` code-splitting) và xây dựng bộ dữ liệu mẫu cục bộ (`localMockAdapter.ts`) phục vụ xem trước UI & kiểm thử tự động trước khi ghép Backend PostgreSQL | *"Thiết kế adapter dữ liệu mẫu cục bộ tương thích hợp đồng REST API cho 10 cụm sân Hà Nội, hỗ trợ giữ chỗ 4 giờ và tối ưu code-splitting Vite."* | **Giữ lại:** khung `localMockAdapter.ts` và cấu hình code-splitting `React.lazy`.<br>**Sửa đổi:** chỉnh lại logic tính ngày địa phương `yyyy-MM-dd` và cấu trúc 6 khung giờ `06:00–22:00`.<br>**Loại bỏ:** mock dữ liệu cũ còn sót tên sân không thuộc Hà Nội. | Chạy `npm run build`, kiểm tra giao diện cục bộ và test thủ công 4 kịch bản đặt sân. | Thành viên 1 (`173820_n04_tv1`) |
| Tuần 13 (`29–30/11/2026`) | Thành viên 2 (`173820_n04_tv2` — Frontend) & Thành viên 3 (`173820_n04_tv3` — SQA) | Xây dựng module Ghép kèo giao hữu (`/#/match`) và viết bộ unit/integration test Vitest + Testing Library | *"Tạo trang bảng tin ghép kèo giao hữu với bộ lọc loại sân/trình độ/chia tiền, modal đăng tin validate SĐT VN và bộ test tích hợp Vitest."* | **Giữ lại:** `MatchPage.tsx`, `CreateMatchPostModal.tsx`, `MatchFeed.test.tsx`.<br>**Sửa đổi:** bổ sung kiểm tra quyền tác giả (`403`) khi đổi trạng thái/xóa bài. | Chạy `npm test` (`198/198` pass ở mốc Tuần 13) và test giao diện trên Chrome. | Thành viên 2 (`173820_n04_tv2`) & Thành viên 3 (`173820_n04_tv3`) |
| Tuần 14 (`01–07/12/2026`) | Thành viên 1 (`173820_n04_tv1`) & Thành viên 3 (`173820_n04_tv3`) | Rà soát bảo mật RBAC/IDOR (`ownerUserId`), triển khai Live Full-Stack API trên Vercel + Neon PostgreSQL (`V1`–`V9`), dịch vụ sân & chốt hóa đơn (`booking_services`) | *"Bổ sung bảng `booking_services`, endpoint chốt hóa đơn cộng dịch vụ phát sinh và kiểm thử toàn bộ luồng đặt sân, giữ chỗ đồng thời, phân quyền trên PostgreSQL."* | **Giữ lại:** `compat.routes.js`, `V5`–`V9` SQL, `SettleInvoiceModal.tsx`.<br>**Sửa đổi:** sửa lỗi `totalPrice` chưa cộng `booking_services` ở danh sách đơn và dashboard; xóa `ActivityLogTable` gây crash ở trang Chủ sân. | Chạy `vitest` (`demo_backend` + `frontend`), kiểm tra API health live và test đa tab trên Chrome. | Thành viên 1 (`173820_n04_tv1`) |
| Tuần 14–15 (`07–08/12/2026`) | Thành viên 1 (`173820_n04_tv1`) & Thành viên 2 (`173820_n04_tv2`) | Sửa lỗi lịch thiếu Chủ Nhật (`CN`), đồng bộ ghi chú cọc, tách doanh thu sân/dịch vụ & theo tháng, thêm trang Feedback Chủ sân (`/#/admin/feedback`), lưu ảnh/mô tả khu sân vào DB (`V10`) | *"Khắc phục lỗi `react-calendar` cắt cột Chủ Nhật; tách thống kê doanh thu tiền sân, dịch vụ và theo tháng; lưu ảnh nén JPEG và mô tả cụm sân vào PostgreSQL; đồng bộ Chủ sân dùng Trang chủ như Client."* | **Giữ lại:** `DateSelector.css`, `DateSelector.tsx`, `AdminFeedbackPage.tsx`, `RevenueBreakdownCards.tsx`, `ServiceBreakdownPanel.tsx`, `MonthlyRevenueChart.tsx`, `V10`.<br>**Sửa đổi:** điều chỉnh enum `user_status` từ `'INACTIVE'` sang `'CLOSED'` theo đúng `V1`. | Chạy `npx tsc --noEmit`, `vitest` (`208/208` FE + `7/7` BE), smoke test trực tiếp trên Neon PostgreSQL và kiểm tra live trên `soccer-booker-live.vercel.app`. | Thành viên 1 (`173820_n04_tv1`) & Thành viên 2 (`173820_n04_tv2`) |
| Tuần 14–15 (`05–10/12/2026`) | Thành viên 3 (`173820_n04_tv3`) & Thành viên 1 (`173820_n04_tv1`) | Định dạng slide LaTeX Beamer (chuẩn HUST Red 4:3, `43` trang), đồng bộ số liệu khảo sát `N = 10` Client, lập tài liệu OpenAPI, RTM, ADR, ERD & Data Dictionary | *"Đồng bộ số liệu khảo sát 10 khách hàng giữa báo cáo và slide, biên dịch PDF/PPTX ≤ 10 MB không lỗi tràn khung; sinh đặc tả OpenAPI 3.0 khớp mã nguồn `demo_backend`."* | **Giữ lại:** cấu trúc bảng LaTeX và khung OpenAPI 3.0.<br>**Sửa đổi:** thêm `[fragile]` cho frame chứa URL có dấu `#`, điều chỉnh DPI xuất PNG `235 DPI` để PPTX ≤ 10 MB, đối chiếu thủ công từng endpoint/bảng với code thực tế. | Chạy `xelatex` (`0` lỗi, `0` Overfull), xem trực tiếp ảnh PNG từng slide, chạy `validate_submission.py` (`[PASSED]`). | Thành viên 3 (`173820_n04_tv3`) |
| Tuần 15–16 (`14–16/12/2026`) | Cả 3 thành viên (`173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`) | Tối ưu hiệu năng `sin1` (`/availability` `2396ms → 636ms`), vá OWASP A05 (`400 INVALID_ID`), khóa ca đã qua (`UTC+7`), ẩn SĐT ghép kèo chưa đăng nhập, viết `Huong_dan_su_dung.md` (2 actor) & rà soát đồng bộ toàn bộ hồ sơ cuối kỳ theo góp ý giảng viên | *"Rà soát nhất quán số liệu khảo sát N=10, tổng 212 FE + 9 BE = 221 test cases, loại bỏ họ tên thật khỏi repo công khai, bổ sung mục Báo cáo Bảo mật–AI vào báo cáo cuối kỳ và viết hướng dẫn sử dụng chi tiết cho 2 vai trò."* | **Giữ lại:** các test bảo mật OWASP A05, `Huong_dan_su_dung.md` và bản cập nhật đồng bộ.<br>**Sửa đổi:** kiểm tra chéo toàn bộ bảng số liệu và ẩn danh dữ liệu mẫu SQL/LandingPage. | Chạy `npm test` (`212/212` FE + `9/9` BE = `221/221` PASS), `validate_submission.py` (`[PASSED]`) và rà soát từng bảng trong báo cáo cuối kỳ. | Cả 3 thành viên (`173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`) |

---

## 3. Hạn chế và lỗi của AI mà nhóm đã phát hiện & tự sửa

1. **Sai lệch tên bảng/enum so với schema thực tế (`V1`):** AI từng đề xuất `status = 'INACTIVE'` cho bảng `users` (trong khi `V1` định nghĩa enum `user_status` là `ACTIVE | SUSPENDED | CLOSED`) và từng nhầm tên bảng `pitch_reviews`/`pitch_comments` thay vì `reviews`/`comments`. Nhóm đã đối chiếu trực tiếp `V1__soccer_booker_demo_schema.sql` và sửa lại chính xác trước khi chạy migration `V10`.
2. **Lệch tên trường giữa Backend và Frontend:** Ở bản đầu tiên của `GET /admin/bookings/:id`, backend trả `name` trong mảng `addOns` còn modal chốt hóa đơn đọc `serviceName`, đồng thời `POST /player/bookings` chưa ghi `booking_services`. Nhóm phát hiện qua kiểm thử thực tế trên live demo và đã viết test tích hợp (`demo_backend/tests/compat.test.js`) khóa chặt lỗi này.
3. **Lỗi cú pháp LaTeX Beamer & giới hạn dung lượng 10 MB:** Khi chèn URL chứa `#/` vào frame thường, `xelatex` báo lỗi `! Illegal parameter number`; khi xuất PPTX ở `260 DPI` dung lượng vượt `10 MB` (`10.16 MB`). Nhóm đã sửa dùng `[fragile]` và tối ưu về `235 DPI` PNG lossless (`≤ 10 MB`).
4. **Hàm giả định không đồng bộ phiên đa tab:** Bản đầu lưu token trong `localStorage` khiến mở 2 tab (Khách hàng & Chủ sân) đè phiên nhau. Nhóm đã chuyển sang `sessionStorage` để cách ly phiên độc lập từng tab khi demo.

---

## 4. Cam kết trách nhiệm học thuật & bảo mật

- **Không rò rỉ dữ liệu nhạy cảm:** Toàn bộ prompt và tài liệu không chứa `DATABASE_URL`, JWT secret, mật khẩu thật hay dữ liệu cá nhân (PII/PHI). Mọi tài khoản demo và dữ liệu khảo sát đều đã ẩn danh/synthetic.
- **Trách nhiệm cuối cùng:** Cả 3 thành viên (`173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`) đã trực tiếp chạy kiểm thử, kiểm duyệt mã nguồn/tài liệu và sẵn sàng giải thích, bảo vệ toàn bộ thiết kế cũng như mã nguồn trong buổi bảo vệ và giai đoạn phản biện.
