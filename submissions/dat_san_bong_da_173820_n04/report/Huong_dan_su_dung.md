# Hướng Dẫn Sử Dụng Hệ Thống Soccer Booker (`Huong_dan_su_dung.md`)

> **Sản phẩm:** Soccer Booker — Hệ thống đặt sân bóng đá trực tuyến & ghép kèo giao hữu khu vực Hà Nội  
> **Case Study:** `CS-18` (`dat_san_bong_da`) — Học phần `ET3260 (KTPMUD)` — Nhóm `173820_n04` (`173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`)  
> **Phiên bản tài liệu:** `v1.0` (Full-Stack Web Application — **Vercel + Neon PostgreSQL 16**)

---

## Mục lục

1. [Tổng quan hệ thống & Cách truy cập](#1-tổng-quan-hệ-thống--cách-truy-cập)
2. [Tài khoản dùng thử & Cô lập phiên đa tab](#2-tài-khoản-dùng-thử--cô-lập-phiên-đa-tab)
3. [Tính năng chung (Khách vãng lai & Mọi vai trò)](#3-tính-năng-chung-khách-vãng-lai--mọi-vai-trò)
4. [Hướng dẫn cho Actor 1 — Khách đặt sân (`CLIENT`)](#4-hướng-dẫn-cho-actor-1--khách-đặt-sân-client)
5. [Hướng dẫn cho Actor 2 — Chủ sân (`PITCH_OWNER`)](#5-hướng-dẫn-cho-actor-2--chủ-sân-pitch_owner)
6. [Vòng đời trạng thái đơn đặt sân](#6-vòng-đời-trạng-thái-đơn-đặt-sân)
7. [Xử lý sự cố thường gặp & Phạm vi giới hạn MVP](#7-xử-lý-sự-cố-thường-gặp--phạm-vi-giới-hạn-mvp)

---

## 1. Tổng quan hệ thống & Cách truy cập

Soccer Booker số hóa toàn bộ quy trình tìm sân, xem khung giờ trống, giữ chỗ 4 giờ chống trùng lịch, đặt cọc, chốt hóa đơn dịch vụ và ghép kèo giao hữu cho **2 nhóm người dùng (Actor)**:

| Actor | Vai trò trong hệ thống | Phạm vi chức năng chính |
|---|---|---|
| **Khách đặt sân** | `CLIENT` | Tìm sân (từ khóa không dấu / bản đồ GPS), đặt sân giữ chỗ 4h, chọn dịch vụ kèm theo, báo cọc chuyển khoản, đổi lịch/hủy đơn/tải hóa đơn, quản lý hồ sơ/ví/mật khẩu, đánh giá & bình luận sân, đăng bài & nhận kèo giao hữu. |
| **Chủ sân** | `PITCH_OWNER` | Toàn bộ quyền trải nghiệm của Khách đặt sân **cộng thêm Cổng Quản trị Chủ sân (`/#/admin`)**: thống kê doanh thu tách sân/dịch vụ/theo tháng, duyệt cọc & chốt hóa đơn phát sinh, quản lý lịch tuần & khóa ca bảo trì, xem & trả lời đánh giá/bình luận, quản lý cụm sân (ảnh/mô tả/STK), sân con, bảng giá theo ca, dịch vụ đi kèm và cài đặt tài khoản. |

### 1.1. Truy cập trực tuyến (khuyên dùng — không cần cài đặt)
- **Live Demo (Full-Stack PostgreSQL thực thời gian thực — Vercel + Neon):**  
  `https://soccer-booker-live.vercel.app/#/`  
  *(API Health check: `https://soccer-booker-api.vercel.app/api/v1/health`)*

### 1.2. Chạy cục bộ trên máy cá nhân (≤ 5 phút, yêu cầu Node.js `>= 20`)
```bash
# 1. Vào thư mục gốc bài nộp
cd submissions/dat_san_bong_da_173820_n04

# 2. Cài đặt toàn bộ phụ thuộc (Frontend + Backend)
npm run install:all

# 3. Xem trước giao diện cục bộ (mặc định dùng dữ liệu mẫu trong src/frontend/.env.example, không cần cài DB)
npm run dev
# Truy cập trình duyệt tại: http://localhost:5173/#/

# (Tùy chọn Full-Stack) Chạy Backend Express + PostgreSQL khi cấu hình DATABASE_URL trong src/demo_backend/.env
npm run dev:be
```
*(Để cấu hình kết nối PostgreSQL cục bộ hoặc Neon Cloud, xem thêm hướng dẫn tại `report/DATABASE_DEPLOY_GUIDE.md` và đặt `VITE_USE_MOCK_DB=false` cùng `VITE_API_BASE_URL` trong `src/frontend/.env`.)*

---

## 2. Tài khoản dùng thử & Cô lập phiên đa tab

Toàn bộ tài khoản và dữ liệu trong hệ thống là **100% dữ liệu mô phỏng (synthetic — Zero PII/PHI)**.

| Vai trò | Email đăng nhập | Mật khẩu | Phạm vi dữ liệu mẫu |
|---|---|---|---|
| **Khách hàng 1 (`CLIENT`)** | `client@soccerbooker.vn` | `Demo@123` | Đặt sân, báo cọc, lịch sử đơn, đánh giá, ghép kèo |
| **Khách hàng 2 (`CLIENT`)** | `client2@soccerbooker.vn` | `Demo@123` | Dùng để kiểm thử đặt trùng slot real-time giữa 2 khách |
| **Chủ sân Bách Khoa (`PITCH_OWNER`)** | `owner_bk@soccerbooker.vn` | `Demo@123` | Sở hữu Cụm 1 (Sân Bách Khoa) — đã tách quyền chống IDOR |
| **Chủ sân 2 (`PITCH_OWNER`)** | `owner2@soccerbooker.vn` | `Demo@123` | Sở hữu Cụm 2–10 (9 cụm sân Hà Nội còn lại) |

> **Mẹo kiểm thử song song nhiều vai trò:** Hệ thống lưu phiên đăng nhập theo từng tab trình duyệt (`sessionStorage`). Bạn có thể mở **Tab 1** đăng nhập `client@soccerbooker.vn` và **Tab 2** đăng nhập `owner_bk@soccerbooker.vn` (hoặc `client2@soccerbooker.vn`) trên cùng một trình duyệt mà không bị đá phiên của nhau.

---

## 3. Tính năng chung (Khách vãng lai & Mọi vai trò)

### 3.1. Trang chủ (`/#/`)
- Giới thiệu tổng quan hệ thống, thanh điều hướng nhanh tới **Đặt sân (`/#/booking`)**, **Ghép kèo (`/#/match`)**, **Khảo sát (`/#/survey`)** và **Đăng nhập / Đăng ký**.
- Khi đã đăng nhập bằng tài khoản `PITCH_OWNER`, thanh điều hướng tự động hiển thị thêm nút **Quản lý sân (`/#/admin`)** giúp chuyển đổi nhanh giữa giao diện khách hàng và cổng chủ sân.

### 3.2. Đăng ký, Đăng nhập & Quên mật khẩu
- **Đăng ký (`/#/register`):** Nhập họ tên hiển thị, email, số điện thoại (định dạng SĐT Việt Nam), mật khẩu và chọn vai trò (`CLIENT` hoặc `PITCH_OWNER`).
- **Đăng nhập (`/#/login`):** Nhập email/mật khẩu hoặc bấm các nút **Điền nhanh tài khoản Demo** để đăng nhập tức thì.
- **Khôi phục mật khẩu (`/#/forgot-password` → `/#/reset-password`):** Nhập email đã đăng ký để nhận mã/liên kết đặt lại mật khẩu mới.

### 3.3. Tìm kiếm cụm sân & Bản đồ GPS (`/#/booking`)
- **Tìm kiếm không dấu:** Nhập từ khóa có dấu hoặc không dấu (ví dụ: `"bach khoa"`, `"my dinh"`, `"cau giay"`), kết hợp bộ lọc theo **Quận/Huyện** và **Loại sân** (`5v5`, `7v7`, `11v11`).
- **Chế độ Danh sách & Bản đồ GPS (OpenStreetMap / Leaflet):**
  - Ở chế độ **Danh sách**, mỗi thẻ sân hiển thị ảnh cụm sân, tên, địa chỉ, mô tả ngắn, điểm đánh giá sao và khoảng giá.
  - Bấm chuyển sang **Bản đồ GPS** để quan sát vị trí 10 cụm sân trên bản đồ Hà Nội; bấm vào từng marker để xem thẻ tóm tắt và bấm **Đặt lịch** để vào chi tiết cụm sân.

### 3.4. Xem chi tiết cụm sân & Lịch khung giờ (`/#/booking/:fieldId`)
- Xem ảnh thực tế, mô tả chi tiết cụm sân, địa chỉ, số lượng sân con, bảng giá ngày thường (T2–T6) & cuối tuần (T7–CN) và danh sách dịch vụ đi kèm.
- Xem lưới **6 khung giờ chuẩn** (`06:00–22:00`) theo đầy đủ **7 ngày trong tuần (`T2–CN`)**:
  - Khung giờ trống hiển thị giá tiền và cho phép chọn.
  - Khung giờ đã qua theo múi giờ Việt Nam (`UTC+7`), khung giờ đã có người đặt/giữ chỗ hoặc bị chủ sân khóa bảo trì sẽ tự động vô hiệu hóa (không cho bấm).
- Xem phần **Đánh giá sao** và **Bình luận hỏi đáp công khai** ở cuối trang.

### 3.5. Khảo sát trải nghiệm (`/#/survey`)
- Cho phép người dùng gửi đánh giá mức độ hài lòng và góp ý cải thiện sản phẩm trực tiếp trong ứng dụng.

---

## 4. Hướng dẫn cho Actor 1 — Khách đặt sân (`CLIENT`)

*(Tài khoản `PITCH_OWNER` cũng có đầy đủ toàn bộ các thao tác dưới đây khi sử dụng giao diện khách hàng).*

### 4.1. Đặt sân, Chọn dịch vụ kèm theo & Giữ chỗ 4 giờ
1. Đăng nhập tài khoản `CLIENT` tại `/#/login`.
2. Vào **Đặt sân (`/#/booking`)** → chọn một cụm sân → mở trang chi tiết `/#/booking/:fieldId`.
3. Chọn **Sân con** (ví dụ: Sân 7 người số 1), chọn **Ngày đặt** trên thanh lịch 7 ngày (`T2–CN`) và bấm chọn một **Khung giờ trống**.
4. *(Tùy chọn)* Chọn thêm **Dịch vụ đi kèm** (nước uống, thuê bóng, áo pít, trọng tài...) và điều chỉnh số lượng — hệ thống tự động tính tổng tạm tính và số tiền cọc cần chuyển.
5. Bấm **Xác nhận đặt sân**:
   - Hệ thống khóa khung giờ ngay lập tức ở trạng thái **`WAITING_FOR_DEPOSIT` (Chờ đặt cọc — Giữ chỗ 4 giờ)**.
   - Nếu có người khác đặt cùng khung giờ ở thời điểm đó, hệ thống chặn trùng lịch (`HTTP 409`) và thông báo để chọn khung giờ khác.

### 4.2. Thanh toán đặt cọc & Báo chuyển khoản (`/#/checkout`)
Sau khi tạo đơn, hệ thống tự động chuyển tới trang **`/#/checkout`**:
- Hiển thị **Đồng hồ đếm ngược 4 giờ** (thời hạn giữ chỗ), mã đơn, chi tiết sân/ngày/ca, danh sách dịch vụ đã đặt trước, tổng tiền và số tiền cọc.
- Hiển thị thông tin **Ngân hàng & Số tài khoản chủ sân** (dữ liệu mẫu) cùng nội dung chuyển khoản gợi ý.
- Người dùng có 2 lựa chọn:
  1. **Xác nhận đã chuyển khoản cọc:** Nhập **Ghi chú chuyển khoản cọc** (ví dụ: tên tài khoản chuyển, mã tham chiếu hoặc lời nhắn cho chủ sân) rồi bấm xác nhận → đơn chuyển sang trạng thái **`DEPOSIT_REPORTED` (Chờ chủ sân duyệt)** và chuyển tới trang kết quả (`/payment/vnpay-return`).
  2. **Thanh toán sau (Giữ 4h):** Rời trang thanh toán mà vẫn giữ chỗ trong vòng 4 giờ. Bạn có thể quay lại báo cọc sau trong mục **Hồ sơ → Lịch sử đặt sân**. Nếu quá 4 giờ không báo cọc, hệ thống tự động chuyển đơn sang **`EXPIRED`** và mở lại khung giờ trống.

### 4.3. Quản lý Hồ sơ, Ví, Lịch sử đặt sân & Bảo mật (`/#/profile`)
Trang Hồ sơ cá nhân gồm **4 tab**:
- **Tab 1 — Thông tin cá nhân (`profile`):**
  - Xem và bấm **Chỉnh sửa** để cập nhật tên hiển thị, số điện thoại (có kiểm tra định dạng SĐT Việt Nam).
  - Xem số dư **Ví điện tử mô phỏng** và thực hiện **Nạp tiền mẫu (Top-up)** để trải nghiệm thanh toán.
- **Tab 2 — Lịch sử đặt sân (`history`):**
  - Theo dõi toàn bộ đơn đặt sân và trạng thái hiện tại.
  - **Báo chuyển khoản cọc:** Tiếp tục thanh toán cho các đơn đang ở trạng thái `WAITING_FOR_DEPOSIT`.
  - **Đổi lịch (Reschedule):** Đổi sang ngày hoặc khung giờ trống khác cho các đơn đủ điều kiện.
  - **Hủy đơn:** Hủy đơn chưa thanh toán hoặc hủy đơn theo quy định (khung giờ sẽ tự động được mở lại).
  - **Tải hóa đơn (Download Invoice):** Xuất/tải thông tin hóa đơn chi tiết của đơn đã xác nhận/hoàn tất.
  - **Đánh giá sân:** Đối với đơn đã hoàn tất (`COMPLETED`), bấm **Đánh giá** để chấm từ `1–5 sao` và viết nhận xét thực tế về chất lượng sân.
- **Tab 3 — Bảo mật (`security`):**
  - Đổi mật khẩu tài khoản bằng cách nhập **Mật khẩu hiện tại**, **Mật khẩu mới** và **Xác nhận mật khẩu mới**.
- **Tab 4 — Điều khoản (`terms`):**
  - Tra cứu chính sách giữ chỗ 4 giờ, quy định đặt cọc và điều kiện hủy/đổi lịch.

### 4.4. Bình luận hỏi đáp trên trang chi tiết sân (`/#/booking/:fieldId`)
- Kéo xuống mục **Hỏi đáp / Bình luận** tại trang chi tiết cụm sân.
- Nhập câu hỏi (về bãi gửi xe, chất lượng cỏ, đèn chiếu sáng...) và gửi. Phản hồi từ Chủ sân sẽ hiển thị trực tiếp bên dưới bình luận của bạn.

### 4.5. Bảng tin Ghép kèo giao hữu (`/#/match`)
1. **Tìm và lọc kèo:** Truy cập `/#/match`, lọc bài đăng theo **Loại sân (`5v5`/`7v7`/`11v11`)**, **Trình độ**, **Cách chia tiền** và **Trạng thái (`Đang mở`, `Đã chốt`, `Đã đóng`)**.
   - *Lưu ý bảo mật:* Khách chưa đăng nhập sẽ thấy số điện thoại liên hệ ở dạng ẩn; đăng nhập để xem đầy đủ SĐT và tương tác.
2. **Đăng bài tìm đối thủ:** Bấm **Đăng bài ghép kèo** → điền tiêu đề, khu vực/cụm sân, thời gian dự kiến, loại sân, trình độ, cách chia tiền, SĐT liên hệ (`0[35789]xxxxxxxx`) và ghi chú → bấm đăng.
3. **Nhận kèo qua bình luận:** Mở bài viết đang mở (`OPEN`), nhập bình luận nhận kèo và gửi trực tiếp.
4. **Quản lý bài đăng của bản thân:** Chỉ tác giả bài viết mới có quyền chuyển trạng thái (`OPEN` → `MATCHED` / `CLOSED`) hoặc **Xóa bài đăng**.

---

## 5. Hướng dẫn cho Actor 2 — Chủ sân (`PITCH_OWNER`)

> **Phân quyền & Bảo mật:** Cổng Chủ sân tại `/#/admin` chỉ dành cho vai trò `PITCH_OWNER`. Tài khoản `CLIENT` truy cập sẽ nhận trang chặn quyền **`/#/403`**. Mỗi Chủ sân chỉ nhìn thấy và thao tác được dữ liệu (cụm sân, đơn đặt, lịch, đánh giá, doanh thu) thuộc các cụm sân do mình sở hữu (`ownerUserId` — chống IDOR).

Sau khi đăng nhập tài khoản Chủ sân (ví dụ `owner_bk@soccerbooker.vn`), bấm **Quản lý sân** trên thanh điều hướng để vào `/#/admin`. Bạn có thể chọn cụm sân cần thao tác ở bộ lọc cụm sân phía trên cùng.

### 5.1. Tổng quan & Thống kê doanh thu (`/#/admin`)
- **Các chỉ số KPI nhanh:** Tổng doanh thu, số đơn đặt sân, số đơn chờ duyệt cọc và tình trạng vận hành.
- **Tách riêng nguồn doanh thu (`RevenueBreakdownCards`):** Phân tách minh bạch giữa **Doanh thu tiền sân** và **Doanh thu dịch vụ đi kèm**.
- **Thống kê theo từng dịch vụ (`ServiceBreakdownPanel`):** Xem số lượng tiêu thụ và doanh thu chi tiết của từng dịch vụ (nước uống, áo pít, thuê bóng...).
- **Biểu đồ doanh thu theo tháng (`MonthlyRevenueChart`):** Theo dõi biến động doanh thu theo từng tháng trong năm.
- **Nhật ký kiểm toán (Audit Log):** Ghi lại đầy đủ dấu vết thời gian và người thực hiện cho các thao tác duyệt đơn, hủy/từ chối, chốt hóa đơn, khóa ca và cập nhật cấu hình sân.

### 5.2. Quản lý Đơn đặt sân, Duyệt cọc & Chốt hóa đơn (`/#/admin/orders`)
1. **Tra cứu đơn hàng:** Xem danh sách đơn đặt thuộc cụm sân mình quản lý; lọc theo trạng thái (`WAITING_FOR_DEPOSIT`, `DEPOSIT_REPORTED`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `EXPIRED`) hoặc tìm theo tên khách/mã đơn.
2. **Kiểm tra chi tiết cọc & dịch vụ đặt trước:** Mở chi tiết đơn để xem sân con, khung giờ, danh sách **dịch vụ khách đã đặt trước** và **ghi chú chuyển khoản cọc** mà khách đã gửi.
3. **Duyệt đơn (Xác nhận cọc):** Sau khi đối soát tiền cọc nhận được, bấm **Xác nhận đơn** → đơn chuyển sang `CONFIRMED`.
4. **Từ chối / Hủy đơn:** Nếu cọc không hợp lệ hoặc khách báo hủy, bấm **Từ chối / Hủy** kèm lý do → đơn hủy và khung giờ lập tức được mở lại.
5. **Chốt hóa đơn hoàn tất (`SettleInvoiceModal`):**
   - Với đơn đang ở trạng thái `CONFIRMED` sau khi trận đấu kết thúc, bấm **Chốt hóa đơn**.
   - Hệ thống tự động nạp sẵn: **Tiền sân**, **Dịch vụ khách đặt trước** và **Tiền cọc đã thu**.
   - Chủ sân có thể **cộng thêm dịch vụ phát sinh tại sân** (ví dụ: thêm thùng nước, thuê thêm áo pít/bóng) từ danh mục dịch vụ của cụm sân.
   - Hệ thống tự động tính công thức:  
     `Số tiền còn phải thu = Tiền sân + Dịch vụ đặt trước + Dịch vụ phát sinh - Tiền cọc đã thu`
   - Bấm **Xác nhận chốt hóa đơn** → đơn chuyển sang `COMPLETED` và doanh thu (tiền sân + từng dịch vụ) tự động cập nhật ngay lên Dashboard.

### 5.3. Lịch sân theo tuần & Khóa ca bảo trì (`/#/admin/schedule`)
- Quan sát trực quan lưới lịch **7 ngày (`T2–CN`) × 6 khung giờ chuẩn** cho từng sân con.
- Các ô lịch phân màu rõ ràng theo trạng thái: Trống, Đang giữ chỗ 4h, Đã xác nhận, Đã hoàn tất, Đã khóa bảo trì.
- **Khóa ca bảo trì (`Block Slot`):** Bấm vào ô khung giờ trống → nhập lý do (bảo trì mặt cỏ, sửa đèn hoặc khách quen đặt trực tiếp) → xác nhận khóa. Khung giờ lập tức hiển thị trạng thái đã khóa trên trang đặt sân của khách hàng.
- **Mở khóa ca (`Unblock Slot`):** Bấm vào ô đang bị khóa bảo trì và chọn mở khóa để mở bán lại cho khách.

### 5.4. Quản lý Đánh giá & Phản hồi khách hàng (`/#/admin/feedback`)
- Xem tập trung toàn bộ **Đánh giá sao (`Reviews`)** và **Bình luận hỏi đáp (`Comments`)** của khách hàng gửi lên các cụm sân mình sở hữu.
- Bấm **Trả lời** dưới bất kỳ bình luận hỏi đáp nào để giải đáp trực tiếp; câu trả lời của Chủ sân sẽ hiển thị ngay lập tức trên trang chi tiết sân (`/#/booking/:fieldId`).

### 5.5. Cài đặt Khu sân, Sân con, Bảng giá, Dịch vụ & Tài khoản (`/#/admin/settings`)
Trang Cài đặt được tổ chức thành **4 phân mục**:
1. **Quản lý Sân bóng (`?tab=pitch-management`):**
   - **Quản lý Khu sân (Complex):** Thêm mới hoặc chỉnh sửa tên khu sân, địa chỉ, mô tả chi tiết, thông tin ngân hàng/STK nhận cọc và **tải lên ảnh khu sân** (ảnh tự động nén tối ưu và lưu vào PostgreSQL, cập nhật tức thì trên giao diện khách hàng).
   - **Quản lý Sân con (Pitch):** Thêm mới, chỉnh sửa hoặc ngừng hoạt động sân con (`5v5`, `7v7`, `11v11`).
   - **Cấu hình Bảng giá theo ca:** Thiết lập giá ngày thường (`T2–T6`) và giá cuối tuần (`T7–CN`) riêng cho từng khung giờ trong 6 ca chuẩn.
   - **Quản lý Dịch vụ đi kèm (`venue_services`):** Thêm, sửa giá hoặc ẩn các dịch vụ bán kèm tại sân (nước uống, bóng, áo pít, trọng tài...).
2. **Thông tin cá nhân (`?tab=profile`):** Cập nhật họ tên hiển thị và số điện thoại liên hệ của Chủ sân.
3. **Bảo mật (`?tab=security`):** Đổi mật khẩu định kỳ cho tài khoản Chủ sân.
4. **Thông báo (`?tab=notifications`):** Bật/tắt các kênh thông báo đơn đặt sân mới và biến động trạng thái.

---

## 6. Vòng đời trạng thái đơn đặt sân

```mermaid
stateDiagram-v2
    [*] --> WAITING_FOR_DEPOSIT: Khách đặt sân (giữ chỗ 4h)
    WAITING_FOR_DEPOSIT --> DEPOSIT_REPORTED: Khách báo chuyển khoản cọc
    WAITING_FOR_DEPOSIT --> EXPIRED: Quá 4h không báo cọc (tự động mở slot)
    WAITING_FOR_DEPOSIT --> CANCELLED: Khách tự hủy đơn
    DEPOSIT_REPORTED --> CONFIRMED: Chủ sân xác nhận đã nhận cọc
    DEPOSIT_REPORTED --> CANCELLED: Chủ sân từ chối cọc / Hủy đơn
    CONFIRMED --> COMPLETED: Chủ sân chốt hóa đơn (kèm DV phát sinh)
    CONFIRMED --> CANCELLED: Hủy đơn theo chính sách
    COMPLETED --> [*]: Khách viết đánh giá & tải hóa đơn
```

---

## 7. Xử lý sự cố thường gặp & Phạm vi giới hạn MVP

### 7.1. Xử lý các tình huống thường gặp

| Tình huống | Nguyên nhân | Cách xử lý |
|---|---|---|
| Báo lỗi **khung giờ đã có người đặt (`409`)** | Có tài khoản khác vừa đặt/giữ chỗ cùng sân, ngày và ca trước đó. | Tải lại lưới lịch và chọn khung giờ hoặc sân con khác còn trống. |
| Không bấm được một số khung giờ trong ngày hôm nay | Khung giờ đã qua theo giờ Việt Nam (`UTC+7`) hoặc Chủ sân đã khóa bảo trì. | Chọn khung giờ muộn hơn trong ngày hoặc chuyển sang ngày kế tiếp. |
| Truy cập `/#/admin` bị chuyển sang trang **`403 Forbidden`** | Đang đăng nhập bằng tài khoản vai trò `CLIENT` hoặc chưa đăng nhập. | Đăng xuất và đăng nhập bằng tài khoản `PITCH_OWNER` (`owner_bk@soccerbooker.vn` / `Demo@123`). |
| Không thấy số điện thoại trong bài Ghép kèo (`/#/match`) | Cơ chế bảo mật ẩn SĐT với khách vãng lai chưa đăng nhập. | Đăng nhập tài khoản bất kỳ (`CLIENT` hoặc `PITCH_OWNER`) để xem đầy đủ SĐT. |
| Muốn đặt lại dữ liệu mẫu về ban đầu (khi chạy xem trước cục bộ không DB) | Dữ liệu xem trước cục bộ được lưu trong `localStorage` của trình duyệt. | Mở DevTools (`F12`) → `Application` → `Local Storage` → xóa dữ liệu của trang và tải lại (`F5`). |

### 7.2. Phạm vi giới hạn của bản MVP (công khai minh bạch)
- **Thanh toán tự động qua cổng ngân hàng / Webhook VNPay / VietQR động:** Nằm ngoài phạm vi MVP; hệ thống áp dụng quy trình đối soát bán tự động (giữ chỗ 4 giờ → hiển thị STK mẫu → khách báo cọc kèm ghi chú → chủ sân duyệt thủ công).
- **Module Giải đấu & Bảng xếp hạng (Nhánh 3):** Đã loại khỏi phạm vi MVP (các đường dẫn `/#/team`, `/#/leagues` tự động điều hướng về Trang chủ) để tập trung hoàn thiện chiều sâu các luồng Đặt sân, Quản trị Chủ sân và Ghép kèo.
