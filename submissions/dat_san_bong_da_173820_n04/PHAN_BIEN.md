# Phản Biện Đồ Án Cuối Kỳ (`PHAN_BIEN.md`) — Nhóm `173820_n04`

> **Học phần:** Kỹ thuật Phần mềm Ứng dụng (`ET3260`) — Lớp `173820`, Nhóm `N04` (`173820_n04`)  
> **Đề tài:** Soccer Booker (`CS-18` / `dat_san_bong_da`)  
> **Pull Request:** [PR #78](https://github.com/fossbk-spec/ktpmud-project/pull/78) (nhánh `submit/dat_san_bong_da-173820_n04`)  
> **Lưu ý tuân thủ quyền riêng tư:** Không ghi MSSV, họ tên thật, email cá nhân hay thông tin nhạy cảm trên repo công khai; chỉ sử dụng mã thành viên ẩn danh (`173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`) khớp `submission.json` và bảng đối chiếu đã nộp riêng trong PDF trên MS Teams.

---

## Câu 1. Quyết định thiết kế / kỹ thuật then chốt, phương án bị loại, tiêu chí loại và minh chứng

> **Thành viên phụ trách chính trả lời:** `173820_n04_tv1` (Nhóm trưởng / Kiến trúc & Backend)

### 1.1. Quyết định thiết kế then chốt được chọn
Nhóm chọn **ADR-01 — Kiến trúc Full-Stack Serverless dạng Modular (React 19 + Vite 8 SPA trên Vercel → Express.js 4 Serverless API trên Vercel Singapore `sin1` → Neon PostgreSQL 16 `ap-southeast-1`, Schema `V1–V10`)**:
1. **Tầng Giao diện (Frontend):** React 19 + TypeScript 5 + Vite 8 triển khai trên **Vercel** (`https://soccer-booker-live.vercel.app/#/`), hỗ trợ code-splitting theo route (`React.lazy`) và tìm kiếm bản đồ GPS (Leaflet).
2. **Tầng Nghiệp vụ & Dữ liệu (Backend + DB):** **Express.js 4 Serverless API** (`src/demo_backend/`) chạy trên **Vercel (`sin1`)** kết nối trực tiếp **Neon PostgreSQL 16** (`ap-southeast-1`, 10 bản migration `V1`–`V10`), đảm bảo xác thực JWT, phân quyền RBAC/Anti-IDOR ở phía server và chống đặt trùng lịch vật lý bằng Partial Unique Index `uq_booking_reserved_slot`.
3. **Hỗ trợ xem trước & kiểm thử cục bộ:** Khi chạy `npm run dev` hoặc `npm test` trên máy sạch không có PostgreSQL, Frontend cung cấp sẵn `localMockAdapter.ts` (bật qua `src/frontend/.env.example`) để tái lập giao diện và chạy 212 unit/integration tests trong `< 5 phút`.

### 1.2. Các phương án thay thế đã xem xét và bị loại

| Phương án thay thế (bị loại) | Tiêu chí loại cụ thể | Lý do loại dựa trên bằng chứng thực tế |
|---|---|---|
| **Phương án A (bị loại):** Triển khai cụm **Spring Boot + Spring Cloud Gateway + Redis + RabbitMQ + MinIO Microservices** (thiết kế lý thuyết ban đầu ở Tuần 4–5). | **(1) Phù hợp quy mô nhóm 3 sinh viên trong 15 tuần**;<br>**(2) Độ ổn định demo trực tuyến 24/7 trên hạ tầng miễn phí**;<br>**(3) Khả năng tái lập máy sạch `≤ 15 phút`.** | Kiến trúc microservices nhiều container đòi hỏi cài JDK, Maven, Docker, Redis, RabbitMQ, MinIO với cấu hình RAM lớn khi chấm trên máy sạch; trên các gói cloud miễn phí, container Spring Boot thường bị *sleep/cold-start* `30–60s` hoặc hết hạn mức bộ nhớ, làm gián đoạn buổi demo trực tiếp và khảo sát người dùng thực tế. |
| **Phương án B (bị loại):** **Ứng dụng Frontend thuần không có Backend và Database** (lưu toàn bộ dữ liệu trên `localStorage` phía trình duyệt). | **(1) Bảo mật RBAC / Anti-IDOR ở phía server**;<br>**(2) Toàn vẹn dữ liệu & chống trùng lịch đồng thời ở tầng CSDL vật lý**;<br>**(3) Đồng bộ dữ liệu đa thiết bị thời gian thực.** | Frontend thuần không thể ép buộc kiểm tra quyền `PITCH_OWNER`/`ownerUserId` ở phía server, không thể dùng **Partial Unique Index (`uq_booking_reserved_slot`)** trên PostgreSQL để chặn race-condition khi nhiều người đặt cùng 1 khung giờ, và không thể demo 2 thiết bị khác nhau đặt sân theo thời gian thực. |

### 1.3. Đánh đổi (Trade-off) & Cơ chế kiểm soát
- **Nợ kỹ thuật chấp nhận có chủ đích:** Loại Nhánh 3 (Giải đấu/BXH) khỏi MVP để tập trung làm sâu Nhánh 1, 2, 4 và Ghép kèo; đồng thời giữ thêm bộ `localMockAdapter.ts` cho kiểm thử tự động Frontend và xem trước offline trên máy sạch nên cần giữ đồng bộ hợp đồng API với `compat.routes.js`.
- **Cách kiểm soát:** Khóa hợp đồng API bằng đặc tả `report/openapi.yaml` (`12` endpoints) và bộ kiểm thử tích hợp ở cả 2 phía (`212` FE tests + `9` BE tests = `221/221` PASS 100%).

### 1.4. Minh chứng cụ thể trong PR #78
- **Tài liệu quyết định kiến trúc:** `report/ADR.md` — Mục `## ADR-01`, trình bày đầy đủ bối cảnh, quyết định, tác động và trade-off.
- **Sơ đồ kiến trúc & hướng dẫn tái lập `< 5 phút`:** `README.md` — Mục `3. Kiến trúc & công nghệ` (sơ đồ Mermaid Full-Stack Vercel + Neon) và Mục `4. Hướng dẫn cài đặt, chạy và kiểm thử`.
- **Mã nguồn kiến trúc Full-Stack:**
  - Express Serverless API + PostgreSQL: `src/demo_backend/api/index.js`, `src/demo_backend/src/routes/compat.routes.js`, `src/demo_backend/src/routes/bookings.routes.js`
  - Ràng buộc chống double-booking vật lý ở tầng PostgreSQL: `src/demo_backend/sql/V1__soccer_booker_demo_schema.sql` (dòng `263`: `CREATE UNIQUE INDEX IF NOT EXISTS uq_booking_reserved_slot`)
  - Bộ mock kiểm thử & xem trước cục bộ: `src/frontend/src/shared/api/localMockAdapter.ts`
- **Kiểm chứng chống trùng lịch đồng thời trên DB thật:** `src/demo_backend/tests/api.test.js` (dòng `375`: `TC-BOOK-03: 10 concurrent booking requests on same slot -> exactly 1 succeeds (201), 9 fail (409)`).
- **Lịch sử commit minh chứng trong PR #78:** `66ef3fa` (tích hợp Live DB Vercel + Neon), `92fae7b` (đồng bộ fix lịch CN/dịch vụ/ghi chú cọc trên cả 2 tầng), `2c636fe` (migration `V10` & trang Feedback), `196e498` (bản chốt cuối).

---

## Câu 2. Rủi ro đã được Test Report bao phủ và rủi ro chưa có test (giải thích giới hạn)

> **Thành viên phụ trách chính trả lời:** `173820_n04_tv3` (BA & SQA), đồng kiểm chứng kỹ thuật cùng `173820_n04_tv1`

### 2.1. Các rủi ro quan trọng nhất ĐÃ được bao phủ bằng kiểm thử tự động (`221/221` PASS)
Bộ kiểm thử tự động của nhóm gồm **`26` file Frontend (`212` tests)** chạy bằng `npm test` (Vitest 4 + React Testing Library) và **`2` file Backend (`9` tests)** chạy bằng `npm test` (Vitest + Supertest), tăng trưởng có kiểm soát qua các mốc `198` (Tuần 13) → `202` (Tuần 14) → **`221` (bản cuối)**.

| STT | Rủi ro nghiệp vụ / kỹ thuật trọng yếu | Cơ chế test bao phủ & Minh chứng trong PR #78 | Kết quả kiểm chứng |
|:---:|---|---|---|
| **1** | **Trùng lịch đặt sân giờ vàng (Double-Booking / Race Condition) & treo slot giữ chỗ quá 4 giờ** | - `src/demo_backend/tests/api.test.js` dòng `375` (`TC-BOOK-03`: bắn 10 request đặt đồng thời vào cùng 1 slot) và dòng `438` (`TC-BOOK-06`: tự động chuyển `EXPIRED` & giải phóng slot sau 4h).<br>- `src/frontend/src/shared/api/__tests__/bookingLifecycle.test.ts` (giả lập đồng hồ `vi.useFakeTimers()` quá 4h & test xung đột `409` khi đặt/đổi lịch). | **PASS 100%:** Đúng `1/10` request trả `201`, `9/10` trả `409`; hết hạn 4h tự mở lại slot. |
| **2** | **Truy cập chéo dữ liệu giữa các Chủ sân (IDOR) & leo thang đặc quyền (RBAC)** | - `src/demo_backend/tests/api.test.js` dòng `367` (`TC-AUTH & RBAC`: chặn `CLIENT` gọi `/api/v1/owner/*` trả `403`).<br>- `src/frontend/src/shared/api/__tests__/ownerIsolationAndVenues.test.ts` (`4/4` test pass kiểm tra cô lập dữ liệu theo `ownerUserId` giữa `owner_bk`, `owner2` và `CLIENT`).<br>- `report/Security_Performance_AI_Report.md` (Mục `1.1`). | **PASS 100%:** Mọi thao tác trái quyền trả HTTP `403`. |
| **3** | **Sai lệch tính tiền hóa đơn dịch vụ, thất lạc ghi chú cọc & sai doanh thu tách biệt** | - `src/demo_backend/tests/compat.test.js` dòng `900` (`preserves pre-booked services & deposit note through checkout -> admin list/detail -> settle -> revenue analytics`).<br>- `src/frontend/src/pages/admin/__tests__/AdminFlows.test.tsx` (duyệt đơn, xem ghi chú cọc, chốt hóa đơn cộng dịch vụ phát sinh, kiểm tra Dashboard). | **PASS 100%:** Khớp chính xác `tiền sân + dịch vụ đặt trước + dịch vụ phát sinh - cọc`. |
| **4** | **Lộ thông tin lỗi CSDL (OWASP A05), lộ SĐT công khai & lỗi UX thực tế (lịch thiếu Chủ Nhật, ca quá giờ)** | - `src/demo_backend/tests/compat.test.js` dòng `1116` (kiểm tra ID sai định dạng trả `400 INVALID_ID`, không rò lỗi DB `500`, và tự khóa ca đã qua theo giờ VN `UTC+7`) & dòng `1134` (ẩn `contactPhone` ở `/match-posts` với khách chưa đăng nhập).<br>- `src/frontend/src/features/booking/components/player/__tests__/DateSelector.test.tsx` (đủ 7 cột `T2–CN`).<br>- `src/frontend/src/shared/api/__tests__/matchPosts.test.ts` (`6` tests), `MatchFeed.test.tsx` (`3` tests), `CreateMatchModal.test.tsx` (`5` tests). | **PASS 100%:** Chặn lỗi cấu hình OWASP A05 & khóa lỗi hồi quy UI. |
| **5** | **Rò rỉ secret/PII, file vượt `10 MB` & lỗi biên dịch production** | - `scripts/validate_submission.py` (chạy trên CI PR #78).<br>- `npx tsc --noEmit` & `npm run build` (`src/frontend/`, đóng gói `dist/ ~2.17 MB`). | **PASS 100%:** CI `[PASSED]`, `0` lỗi TypeScript, `0` `.env`/secret/MSSV. |

### 2.2. Các rủi ro CHƯA có kiểm thử tự động & Giải thích giới hạn minh bạch
Nhóm công khai **5 nhóm rủi ro chưa được bao phủ bằng test tự động** và giải thích rõ phạm vi giới hạn:

1. **Kiểm thử chịu tải quy mô lớn (Load / Stress Test 500+ người dùng đồng thời):**
   - *Hiện trạng:* Nhóm mới kiểm thử tranh chấp đồng thời 10 request trên 1 slot (`TC-BOOK-03`) và đo thời gian phản hồi thực tế của API `/availability` trên Vercel `sin1` + Neon (`2396 ms → 636 ms`, ghi tại `report/Security_Performance_AI_Report.md` & `README.md`), **chưa chạy kịch bản JMeter/k6 500 CCU**.
   - *Giải thích giới hạn:* Hạ tầng live dùng gói miễn phí (Vercel Hobby + Neon Free Tier có giới hạn connection pool & compute hours), việc bắn tải nặng trực tiếp có nguy cơ chạm ngưỡng khóa tạm dịch vụ trước buổi bảo vệ. Nhóm đã ghi nhận hạng mục này vào lộ trình sau học phần (Mục `5.2` báo cáo & Câu `10` phiếu đánh giá).
2. **Kiểm thử E2E tự động trên trình duyệt thật (Playwright / Cypress):**
   - *Hiện trạng:* `212` test Frontend hiện chạy trên môi trường DOM giả lập `jsdom` (Vitest + React Testing Library); các tương tác thực tế như render tile bản đồ GPS Leaflet, kéo thả giao diện mobile thật hay đồng bộ 2 tab thật giữa Khách và Chủ sân mới được kiểm thử thủ công và ghi hình minh chứng trong **Video Demo `5p21s`** (link tại `README.md` Mục `1`).
   - *Giải thích giới hạn:* Thiết lập Playwright trong thời gian cuối kỳ đòi hỏi thêm bước cài đặt browser binary nặng và dễ gây chậm/flaky trên máy chấm không có cấu hình CI browser.
3. **Kiểm thử giới hạn tốc độ (Rate Limiting / Chống Brute-Force đăng nhập):**
   - *Hiện trạng:* Hệ thống đã kiểm tra độ mạnh mật khẩu & xác thực JWT (`securitySchema`, `auth.js`), nhưng **chưa cài đặt middleware rate-limit phân tán (Redis)** cho endpoint `/login`, do đó chưa có test tự động chặn tấn công brute-force nhiều lần sai mật khẩu.
   - *Giải thích giới hạn:* Do kiến trúc Express Serverless trên Vercel là *stateless*, bộ đếm rate-limit trong RAM không giữ được trạng thái giữa các lần gọi hàm; cần dịch vụ ngoài như Upstash Redis khi triển khai thực tế.
4. **Kiểm thử tích hợp cổng thanh toán ngân hàng thật (VNPay / VietQR Webhook):**
   - *Giải thích giới hạn:* Nằm **ngoài phạm vi MVP** đã công bố minh bạch tại `README.md` (Mục `2`) và `report/RTM.md` (Mục `2`, dòng `21`). Quy trình hiện tại là bán tự động (giữ chỗ 4h → báo cọc kèm ghi chú → chủ sân duyệt thủ công).
5. **Diễn tập khôi phục sao lưu CSDL (Backup & Disaster Recovery Drill):**
   - *Giải thích giới hạn:* Hệ thống đang dựa vào cơ chế lưu trữ & Point-in-Time Recovery mặc định của Neon PostgreSQL, chưa xây dựng kịch bản tự động diễn tập khôi phục dữ liệu sau sự cố.

---

## Câu 3. Một đoạn mã cụ thể do AI hỗ trợ và quy trình kiểm chứng thực tế của nhóm

> **Thành viên phụ trách chính trả lời:** `173820_n04_tv1` (người trực tiếp rà soát, sửa mã & chạy smoke test Neon) và `173820_n04_tv3` (người viết & xác minh bộ test hồi quy)

### 3.1. Đoạn mã / nội dung cụ thể do AI hỗ trợ được chọn để chứng minh
Nhóm chọn phần mã triển khai **luồng Dịch vụ đặt trước (`booking_services`), Chốt hóa đơn cộng dịch vụ phát sinh & Migration `V10`** (được khai báo tại `AI_USAGE.md` — Mục `2`, dòng `23–24` và Mục `3`, điểm `1–2`), bao gồm:
- `src/demo_backend/src/routes/compat.routes.js` (các route `POST /player/bookings`, `GET /admin/bookings/:id`, `POST /admin/bookings/:id/settle`, `GET /admin/dashboard/stats`)
- `src/demo_backend/sql/V9__booking_services.sql` và `src/demo_backend/sql/V10__complex_media_and_owner_cleanup.sql`
- `src/frontend/src/features/booking/components/admin/SettleInvoiceModal.tsx`

### 3.2. Các lỗi cụ thể trong đầu ra của AI mà nhóm đã phát hiện (không chấp nhận nguyên văn)
Khi kiểm tra kỹ mã nguồn AI sinh ra ban đầu, nhóm phát hiện **2 lỗi nghiêm trọng** nếu đưa thẳng vào bài nộp sẽ gây lỗi runtime và sai tiền hóa đơn:
1. **Lệch tên trường & thiếu ghi dữ liệu dịch vụ giữa Backend và Frontend (`AI_USAGE.md` dòng `33`):**
   - Bản đầu của `GET /admin/bookings/:id` do AI viết trả về khóa `name` trong mảng `addOns`, trong khi `SettleInvoiceModal.tsx` ở Frontend đọc `serviceName` (khiến tên dịch vụ đặt trước hiển thị trống khi Chủ sân mở modal chốt hóa đơn).
   - Đồng thời, `POST /player/bookings` ban đầu chỉ tính giá sân mà chưa ghi danh sách dịch vụ khách chọn vào bảng `booking_services`, dẫn tới tổng tiền hóa đơn và biểu đồ doanh thu bị thiếu phần dịch vụ đặt trước.
2. **Sai giá trị enum và tên bảng so với schema gốc `V1` (`AI_USAGE.md` dòng `32`):**
   - Khi hỗ trợ viết migration `V10__complex_media_and_owner_cleanup.sql`, AI từng đề xuất `SET status = 'INACTIVE'` cho tài khoản cũ `owner@soccerbooker.vn` và từng gọi nhầm tên bảng `pitch_reviews` / `pitch_comments`.
   - Khi đối chiếu schema gốc `V1__soccer_booker_demo_schema.sql` (dòng `14`), enum `user_status` chỉ định nghĩa 4 giá trị `('PENDING_VERIFICATION', 'ACTIVE', 'SUSPENDED', 'CLOSED')` (không có `'INACTIVE'`), và bảng thật tên là `reviews` / `comments`. Nếu chạy trực tiếp lệnh của AI sẽ làm lỗi transaction trên PostgreSQL.

### 3.3. Quy trình 4 bước nhóm đã dùng để kiểm chứng trước khi đưa vào bài nộp
1. **Bước 1 — Đối chiếu trực tiếp với Schema gốc (`V1`) & Code Review:**
   - Thành viên `173820_n04_tv1` mở `src/demo_backend/sql/V1__soccer_booker_demo_schema.sql` (dòng `14`) xác minh kiểu enum `user_status`, sửa lại `src/demo_backend/sql/V10__complex_media_and_owner_cleanup.sql` (dòng `16–18`) dùng đúng `SET status = 'CLOSED'` và sửa tên bảng sang `reviews` / `comments`.
   - Thống nhất lại tên trường `serviceName` và bổ sung câu lệnh `INSERT INTO booking_services` ngay trong transaction của `POST /player/bookings` tại `src/demo_backend/src/routes/compat.routes.js`.
2. **Bước 2 — Viết test tích hợp hồi quy khóa chặt lỗi (`Regression Test`):**
   - Thành viên `173820_n04_tv1` và `173820_n04_tv3` viết ca test đầu-cuối tại `src/demo_backend/tests/compat.test.js` (dòng `900`: `preserves pre-booked services & deposit note through checkout -> admin list/detail -> settle -> revenue analytics`) cùng ca test giao diện tại `src/frontend/src/pages/admin/__tests__/AdminFlows.test.tsx`.
   - Ca test xác minh tự động toàn bộ chuỗi: Khách đặt sân kèm dịch vụ → báo cọc kèm ghi chú → Chủ sân mở chi tiết đơn thấy đúng `serviceName` & ghi chú → Chốt hóa đơn cộng dịch vụ phát sinh → Dashboard tách chính xác `pitchRevenue` và `serviceRevenue`.
3. **Bước 3 — Chạy toàn bộ bộ kiểm thử tự động & kiểm tra biên dịch:**
   - Chạy `npm test` tại `src/demo_backend/` (`2` file, `9/9` PASS) và `src/frontend/` (`26` file, `212/212` PASS), cùng `npx tsc --noEmit` (`0` lỗi) và `scripts/validate_submission.py` (`[PASSED]`).
4. **Bước 4 — Smoke test trực tiếp trên Live DB thật (Neon PostgreSQL + Vercel) & lưu bằng chứng Video:**
   - Áp dụng trực tiếp migration `V9`–`V10` lên Neon PostgreSQL, thao tác thật trên `https://soccer-booker-live.vercel.app/#/` luồng đặt sân chọn dịch vụ và Chủ sân chốt hóa đơn cộng thêm dịch vụ phát sinh (`+50.000đ` áo pít), kiểm tra doanh thu cập nhật tức thời — bằng chứng trực quan được ghi lại tại phút **`3:37–4:05`** trong **Video Demo `5p21s`** (link tại `README.md` Mục `1`).

### 3.4. Minh chứng cụ thể trong PR #78
- **Khai báo AI:** `AI_USAGE.md` (Mục `2` dòng `23–24`, Mục `3` điểm `1–2` dòng `32–33`).
- **Schema gốc & Migration đã sửa:** `src/demo_backend/sql/V1__soccer_booker_demo_schema.sql` (dòng `14`), `src/demo_backend/sql/V9__booking_services.sql`, `src/demo_backend/sql/V10__complex_media_and_owner_cleanup.sql` (dòng `16–18`).
- **Mã nguồn & Test khóa lỗi:** `src/demo_backend/src/routes/compat.routes.js`, `src/demo_backend/tests/compat.test.js` (dòng `900`, `997`, `1039`), `src/frontend/src/features/booking/components/admin/SettleInvoiceModal.tsx`, `src/frontend/src/pages/admin/__tests__/AdminFlows.test.tsx`.
- **Commits minh chứng:** `92fae7b` và `2c636fe` trong PR #78 (đồng bộ từ các commit sửa lỗi `1f91918`, `c50ef2a`, `8a0ed8f`, `e3120af` của nhánh `live-db-demo`).

---

## Cam kết của nhóm
Các câu trả lời trong `PHAN_BIEN.md` phản ánh đúng thực tế triển khai của Nhóm `173820_n04`, không chứa MSSV, họ tên thật, email cá nhân hay thông tin bí mật; toàn bộ khẳng định đều gắn với tệp, dòng mã, test case và commit có thể kiểm chứng trực tiếp trên **PR #78**. Các thành viên thực hiện (`173820_n04_tv1`, `173820_n04_tv3`) sẵn sàng giải thích chi tiết và demo trực tiếp trong buổi bảo vệ.
