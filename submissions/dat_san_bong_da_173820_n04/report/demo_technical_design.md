# TÀI LIỆU THIẾT KẾ KỸ THUẬT HỆ THỐNG (FULL-STACK VERCEL + NEON POSTGRESQL)
## Dự án: Soccer Booker – Hệ thống Đặt sân bóng đá trực tuyến & Quản lý Sân bóng (Phạm vi MVP: Nhánh 1, 2, 4 & Ghép kèo)

**Phiên bản:** 3.0 (Full-Stack Web Application — React 19 + Vite 8 trên Vercel → Express.js 4 Serverless API `sin1` → Neon PostgreSQL 16 `ap-southeast-1`, Schema `V1–V10`)  
**Nhóm thực hiện:** Nhóm 04 (`173820_n04`) — Thành viên: `173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`

---

## 1. PHẠM VI TRIỂN KHAI HỆ THỐNG

| Nhánh | Tên phân hệ | Trạng thái | Chức năng chính |
|:---:|---|:---:|---|
| **Nhánh 1** | **Quản lý tài khoản & Xác thực** | **Đã triển khai** | Đăng ký (`CLIENT` / `PITCH_OWNER`), đăng nhập JWT (email/SĐT), cập nhật hồ sơ, đổi mật khẩu, cô lập phiên theo tab (`sessionStorage`) |
| **Nhánh 2** | **Đặt sân, Giữ chỗ 4h, Cọc & Cộng đồng** | **Đã triển khai** | Tìm 10 cụm sân Hà Nội (lọc không dấu, quận/huyện, bản đồ GPS OpenStreetMap), 6 ca chuẩn (`06:00–22:00`), lịch 7 ngày (`T2–CN`), khóa ca đã qua (`UTC+7`), đặt giữ chỗ 4 giờ chống trùng real-time, báo cọc kèm ghi chú, hủy/đổi lịch, đánh giá & bình luận |
| **Nhánh 4** | **Quản lý sân bóng, Khung giờ & Doanh thu** | **Đã triển khai** | Quản lý cụm sân (lưu ảnh nén JPEG & mô tả vào PostgreSQL `V10`), sân con (`5v5`/`7v7`/`11v11`), bảng giá ngày thường/cuối tuần, dịch vụ đi kèm (`V7`–`V9`), duyệt đơn cọc, chốt hóa đơn phát sinh, khóa ca bảo trì, trang Đánh giá & Phản hồi (`/#/admin/feedback`), lịch tuần, thống kê tách doanh thu sân/dịch vụ/theo tháng & Audit Log (chống IDOR `ownerUserId`) |
| **Mở rộng MVP** | **Ghép kèo giao hữu (`/#/match`)** | **Đã triển khai** | Bảng tin tìm đối thủ (`V5`), lọc loại sân/trình độ/chia tiền, validate SĐT VN, ẩn SĐT với khách chưa đăng nhập, bình luận nhận kèo & phân quyền tác giả |
| **Nhánh 3** | **Quản lý giải đấu phong trào** | **Ngoài phạm vi MVP** | Tạm hoãn để tập trung hoàn thiện chiều sâu Nhánh 1, 2, 4 và Ghép kèo |

---

## 2. KIẾN TRÚC KỸ THUẬT FULL-STACK (VERCEL + NEON POSTGRESQL)

```mermaid
flowchart LR
  User["Trình duyệt (CLIENT / PITCH_OWNER)"] -->|"HTTPS (soccer-booker-live.vercel.app)"| SPA["React 19 + TypeScript 5 + Vite 8 SPA"]
  SPA -->|"REST API + JWT (Axios)"| API["Express.js 4 Serverless API (Vercel sin1)"]
  API -->|"pg Pool (SSL, Parameterized SQL)"| PG[("Neon PostgreSQL 16 (ap-southeast-1, V1..V10)")]
```

### 2.1. Ngăn xếp công nghệ (Tech Stack)
* **Frontend (`src/frontend/` — triển khai trên Vercel):**
  * **React 19 + TypeScript 5 + Vite 8** (`base: "./"`, `React.lazy` code-splitting theo route + lazy-load bản đồ Leaflet `MapSearch`), **Tailwind CSS v4**, **TanStack React Query**, **Zod**, **HashRouter** (`/#/booking`, `/#/admin`, `/#/profile`, `/#/checkout`, `/#/match`).
  * Hỗ trợ chế độ xem trước cục bộ (`localMockAdapter.ts` bật qua `src/frontend/.env.example`) giúp máy mới chưa cài PostgreSQL vẫn có thể chạy `npm run dev` và thực thi bộ 212 unit/integration tests Frontend nhanh chóng.
* **Backend (`src/demo_backend/` — Express.js 4 Serverless trên Vercel Singapore `sin1`):**
  * **Node.js 20 + Express 4 + `pg`**, xác thực **JWT (`jsonwebtoken`)** và băm mật khẩu **`bcryptjs`**.
  * Các nhóm route chính: `auth.routes.js`, `bookings.routes.js`, `compat.routes.js`, `matchPosts.routes.js`, `owner.routes.js`, `pitches.routes.js`, cùng tác vụ tự động hết hạn giữ chỗ `bookingExpiryJob.js`.
* **Cơ sở dữ liệu (`src/demo_backend/sql/V1..V10` — Neon PostgreSQL 16 `ap-southeast-1`):**
  * 10 bản migration có phiên bản (`V1`–`V10`), 19+ bảng quan hệ, 4 enum, `btree_gist`, Partial Unique Index `uq_booking_reserved_slot` và view `v_pitch_rating_summary`.

### 2.2. Các cơ chế nghiệp vụ & bảo mật cốt lõi
1. **Phân quyền 2 vai trò (`CLIENT` & `PITCH_OWNER`) & Anti-IDOR:**
   - Middleware JWT xác thực token và vai trò trên mọi endpoint được bảo vệ (`401`/`403`).
   - Toàn bộ API `/admin/*` đều lọc `JOIN pitch_complexes pc ... WHERE pc.owner_user_id = $userId`, cô lập hoàn toàn dữ liệu giữa Chủ sân Bách Khoa (`owner_bk@soccerbooker.vn`, Cụm 1) và Chủ sân 2 (`owner2@soccerbooker.vn`, Cụm 2–10).
   - Vá OWASP A05: kiểm tra định dạng tham số ID ở tầng API, trả về `400 INVALID_ID` thay vì rò lỗi SQL `500`.
2. **Chống đặt trùng lịch vật lý & Hết hạn giữ chỗ 4 giờ:**
   - Ràng buộc cứng `uq_booking_reserved_slot` trên `(pitch_id, booking_date, time_slot_id)` với `WHERE status IN ('PENDING', 'WAITING_FOR_DEPOSIT', 'CONFIRMED', 'COMPLETED', 'NO_SHOW')`.
   - Khi nhiều request đặt cùng 1 slot đến đồng thời trong transaction, PostgreSQL chỉ cho phép đúng 1 bản ghi `INSERT` thành công (`201`), các request còn lại trả **HTTP `409 Conflict`** (kiểm chứng bởi `TC-BOOK-03`: 10 concurrent requests → 1 `201`, 9 `409`).
   - `bookingExpiryJob.js` tự động chuyển các đơn `WAITING_FOR_DEPOSIT` quá `expires_at` (4 giờ) sang `EXPIRED` và mở lại slot.
3. **Luồng Đặt cọc chuyển khoản, Dịch vụ đi kèm & Chốt hóa đơn:**
   - Khách đặt sân kèm dịch vụ (`booking_services`) → nhận mã đơn (`SB-YYYYMMDD-XXXX`), đếm ngược 4 giờ, thông tin ngân hàng chủ sân → gửi báo chuyển khoản cọc kèm ghi chú (`POST /bookings/:id/deposit-reports`).
   - Chủ sân tại `/#/admin/orders` xem ghi chú cọc và dịch vụ đặt trước → bấm **Xác nhận đơn** (`CONFIRMED`) → **Chốt hóa đơn** (`POST /admin/bookings/:id/settle`, cộng dịch vụ phát sinh) → chuyển `COMPLETED` và cập nhật tức thì thống kê doanh thu tách riêng (`pitchRevenue`, `serviceRevenue`, `serviceBreakdown`, `monthlyRevenue`) & Audit Log.
4. **Lưu trữ Ảnh & Mô tả cụm sân bền vững (`V10`):**
   - Ảnh khu sân được nén trên trình duyệt (Canvas JPEG, max width `1000px`, quality `0.8`) gửi qua JSON `POST/PUT /admin/venues` và lưu vào cột `pitch_complexes.description`, `pitch_complexes.image_url` trên Neon PostgreSQL.
