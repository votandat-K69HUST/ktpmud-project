# KẾ HOẠCH KIỂM THỬ VÀ NGHIỆM THU HỆ THỐNG (TEST PLAN)
## Dự án: Soccer Booker (Full-Stack Vercel + Neon PostgreSQL 16)

**Mục tiêu:** Bảo đảm toàn bộ luồng nghiệp vụ Nhánh 1, 2, 4 và Ghép kèo hoạt động chính xác trên kiến trúc Full-Stack (React 19 + Vite 8 → Express.js 4 Serverless API → Neon PostgreSQL 16 `V1`–`V10`), và đạt 100% pass trên toàn bộ `221` kiểm thử tự động (`212` Frontend + `9` Backend).

---

## 1. PHẠM VI & CẤP ĐỘ KIỂM THỬ
- **Backend API & Database Integration Tests (`src/demo_backend/tests/api.test.js`, `compat.test.js` — `9` tests):** Kiểm thử bằng Vitest + Supertest luồng đăng nhập JWT, phân quyền RBAC/Anti-IDOR, tranh chấp đồng thời 10 request trên cùng 1 slot (`TC-BOOK-03`: 1 `201`, 9 `409`), tự động hết hạn giữ chỗ 4h (`TC-BOOK-06`), bảo toàn dịch vụ đặt trước & ghi chú cọc khi chốt hóa đơn, tách doanh thu, lưu ảnh/mô tả khu sân (`V10`), vá OWASP A05 (`400 INVALID_ID`) và ẩn SĐT bài ghép kèo với khách chưa đăng nhập.
- **Frontend Unit, Schema & Integration Tests (`src/frontend/` — `26` files, `212` tests):** Kiểm thử bằng Vitest 4 + React Testing Library các schema Zod, business utils, component (`LoginForm`, `RegisterForm`, `DateSelector`, `BookingConfirmModal`, `SlotCard`, `VenueCard`, `SettleInvoiceModal`), và vòng đời nghiệp vụ trên bộ mock cục bộ (`localMockAdapter`, `bookingLifecycle`, `ownerIsolationAndVenues`, `matchPosts`, `AdminFlows`, `CheckoutAndProfile`).
- **Build & Submission Verification:** `tsc -b && vite build` biên dịch TypeScript sạch 0 lỗi, đóng gói bundle tối ưu (`base: "./"`), và `scripts/validate_submission.py` đạt `[PASSED]`.

---

## 2. BỘ CA KIỂM THỬ CỐT LÕI (CORE TEST CASES)

| Mã TC | Phân hệ | Kịch bản kiểm thử | Kết quả mong đợi |
|---|---|---|---|
| **TC-01** | Auth & RBAC (Nhánh 1) | Đăng nhập `client@soccerbooker.vn` và `owner_bk@soccerbooker.vn` (`Demo@123`); kiểm tra cô lập phiên theo tab (`sessionStorage`) và chặn `CLIENT` vào `/#/admin` | Điều hướng đúng vai trò; `CLIENT` gọi `/admin/*` hoặc `/api/v1/owner/*` trả HTTP `403`; Chủ sân 1 và Chủ sân 2 cô lập dữ liệu (Anti-IDOR). |
| **TC-02** | Tìm sân & Bản đồ (Nhánh 2) | Truy cập `/#/booking`, tìm không dấu `"bach khoa"` hoặc chuyển chế độ Bản đồ GPS | Lọc chính xác `Cụm Sân Bóng Đá Bách Khoa`, hiển thị ảnh/mô tả từ DB, marker GPS và khoảng giá chính xác. |
| **TC-03** | Đặt sân & Chống trùng đồng thời (Nhánh 2) | Gửi 10 request đặt đồng thời vào cùng 1 `(pitch_id, booking_date, time_slot_id)` (`TC-BOOK-03`); kiểm tra tự động hết hạn sau 4 giờ (`TC-BOOK-06`) | Đúng `1/10` request trả `201` (`WAITING_FOR_DEPOSIT`, giữ 4h), `9/10` trả `409 Conflict`; quá 4h tự chuyển `EXPIRED` và mở lại slot. |
| **TC-04** | Dịch vụ, Báo cọc & Chốt hóa đơn (Nhánh 2 + 4) | Khách đặt sân kèm dịch vụ, gửi ghi chú báo cọc tại `/#/checkout`; Chủ sân tại `/#/admin/orders` duyệt cọc (`CONFIRMED`) và chốt hóa đơn cộng dịch vụ phát sinh (`COMPLETED`) | Ghi chú cọc & dịch vụ đặt trước hiển thị đầy đủ; hóa đơn tính đúng `tiền sân + DV đặt trước + DV phát sinh - cọc`; Dashboard tách chính xác `pitchRevenue`, `serviceRevenue`, `serviceBreakdown` & `monthlyRevenue`. |
| **TC-05** | Đánh giá, Bình luận & Ghép kèo (Nhánh 2 + Mở rộng) | Khách gửi đánh giá/bình luận tại chi tiết sân; Chủ sân trả lời tại `/#/admin/feedback`; đăng bài & nhận kèo tại `/#/match` | Dữ liệu lưu bền vững trên PostgreSQL; khách chưa đăng nhập bị ẩn SĐT ở `/#/match`; chỉ tác giả bài ghép kèo được đổi trạng thái/xóa (`403` với người khác). |
