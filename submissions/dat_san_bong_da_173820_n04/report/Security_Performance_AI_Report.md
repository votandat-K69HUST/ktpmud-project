# Báo Cáo Bảo Mật, Hiệu Năng & Đánh Giá AI — Soccer Booker (`CS-18`, Nhóm `173820_n04`)

> **Mốc nộp:** Tuần 14 (`07/12/2026 23:59`) — Chương 9, 10, 11  
> **Ngày cập nhật mới nhất:** `2026-12-16` *(Bổ sung rà soát bản cuối Tuần 15–16: vá OWASP A05 `400 INVALID_ID`, khóa khung giờ đã qua theo giờ VN `UTC+7`, ẩn SĐT bài ghép kèo với khách chưa đăng nhập, tối ưu `/availability` `2396ms → 636ms` trên `sin1`, tổng bộ kiểm thử bản cuối **`212` FE + `9` BE = `221/221` PASS 100%**)*  
> **Thành viên thực hiện (Mã thành viên):** `173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3` (tuân thủ Zero PII/PHI)

---

## Phần 1. Rà Soát Bảo Mật & An Toàn Dữ Liệu

### 1.1. Phân quyền RBAC & Chống truy cập chéo (Anti-IDOR)
Hệ thống tách rõ 2 vai trò `CLIENT` (Khách đặt sân) và `PITCH_OWNER` (Chủ sân), đồng thời tách quyền sở hữu dữ liệu theo từng Chủ sân:

| Lớp kiểm tra | Thành phần & Vị trí | Cơ chế bảo vệ đã kiểm chứng |
|---|---|---|
| **Route Guard (UI)** | `AdminProtectedRoute` (`src/features/auth/components/AdminProtectedRoute.tsx:9-27`) | Chặn chưa đăng nhập → `/login`; chặn tài khoản `CLIENT` truy cập `/admin/*` → `/403`. |
| **Owner Ownership (Anti-IDOR)** | `requirePitchOwner`, `requireVenueOwnership`, `requirePitchOwnership` (`src/shared/api/localMockAdapter.ts` & `src/demo_backend/src/routes/compat.routes.js`) | Chủ sân Bách Khoa (`owner_bk@soccerbooker.vn`, Cụm 1) và Chủ sân 2 (`owner2@soccerbooker.vn`, Cụm 2–10) bị cô lập dữ liệu hoàn toàn; truy cập/sửa/duyệt đơn hoặc khóa slot của chủ khác trả HTTP `403`. *(Tài khoản cũ `owner@soccerbooker.vn` đã đóng ở migration `V10`.)* |
| **Client Booking Anti-IDOR** | `PATCH /player/bookings/:id/cancel`, `POST /bookings/:id/deposit-reports` (`localMockAdapter.ts:1440, 1508`) | Kiểm tra `booking.userId === currentUser.id`; từ chối `403` nếu thao tác đơn của người chơi khác. |
| **MatchPost Author Check** | `PATCH /match-posts/:id/status`, `DELETE /match-posts/:id` (`localMockAdapter.ts:2336, 2410`) | Chỉ tác giả bài đăng (`post.authorUserId === currentUser.id`) mới được đổi trạng thái (`OPEN`/`MATCHED`/`CLOSED`) hoặc xóa bài (`403` với user khác). |
| **Đồng bộ phiên 401** | `apiClient.ts` + `AuthProvider.tsx` | Khi gặp `401`, xóa storage và phát sự kiện `auth:unauthorized` để `AuthProvider` gọi `logout()` đồng bộ React state ngay lập tức. |
| **Cô lập phiên theo Tab & Reset Context Chủ sân** | `tokenStorage.ts` (`sessionStorage`) + `VenueProvider.tsx` + `BookingField.tsx` | Lưu phiên đăng nhập riêng từng tab bằng `sessionStorage` (không bị tab Khách/Chủ sân đè nhau), `VenueProvider` tự reset `selectedVenueId` theo `currentUserId` khi đổi chủ (tránh `403` sân chủ cũ), và nút Back ở `BookingField` trỏ thẳng `/booking` (tránh lùi nhầm `/admin`). |

*Kiểm chứng tự động:* `src/shared/api/__tests__/ownerIsolationAndVenues.test.ts` (4/4 test pass) xác nhận các kịch bản `403` giữa `CLIENT`, Chủ sân 1 và Chủ sân 2.

### 1.2. Kiểm tra dữ liệu đầu vào (Input Validation) & Chống XSS
- **Zod Schemas (`5` schema):** `securitySchema` (đổi mật khẩu ≥ 8 ký tự & khớp xác nhận), `notificationSchema`, `venueFormSchema`, `pitchFormSchema` (kiểm tra giá ≥ 0 & `Number.isFinite`), `createMatchPostSchema` (validate caption, sân, SĐT VN `^0[35789]\d{8}$`).
- **Regex Validation trên Auth & Hồ sơ:** `LoginForm` (`EMAIL_OR_PHONE_REGEX`), `RegisterForm` (tách riêng `EMAIL_REGEX` và `PHONE_REGEX`, mật khẩu ≥ 6 ký tự), `ForgotPasswordPage`, `ProfilePage` (`PHONE_REGEX`).
- **Chống XSS / Injection:** Quét toàn bộ mã nguồn `frontend/src` ghi nhận **`0` lượt dùng `dangerouslySetInnerHTML`, `eval()`, `outerHTML`, `document.write`** và **`0` `innerHTML` trong mã production**.

### 1.3. Quét Secret, `.env` & Tuân thủ Zero PII/PHI
- **File `.env` & Secret Scan:**
  - Trong gói nộp `submissions/dat_san_bong_da_173820_n04/`: **`0` file `.env` thật** (chỉ giữ `.env.example` với `VITE_USE_MOCK_DB=true`).
  - **`0` khóa API thật, JWT secret, token (`sk-`, `ghp_`, `AIza`, `AKIA`) hay chuỗi DB thật** trong mã nguồn và tài liệu.
- **Zero PII/PHI & Ẩn danh trên repo công khai:**
  - Toàn bộ tài khoản mẫu (`owner`, `owner2`, `client`, `client2`), SĐT (`0900000101`–`0900000106`, `0912345678`, `0987654321–2`), 10 cụm sân và bài ghép kèo đều là **100% synthetic**.
  - Đã ẩn danh toàn bộ họ tên thành viên trong `submissions/dat_san_bong_da_173820_n04/` sang MSSV (`173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`).

---

## Phần 2. Tối Ưu & Số Liệu Hiệu Năng Thực Tế

### 2.1. Các kỹ thuật tối ưu đã áp dụng
1. **Code-Splitting theo route (`React.lazy` + `Suspense`):** Tách riêng từng trang Admin/Player và đặc biệt tách thư viện bản đồ Leaflet (`MapSearch`) khỏi bundle chính để trang chủ & luồng đặt sân tải nhanh tức thì.
2. **Tối ưu độ trễ API vùng Singapore (Vercel `sin1` + Neon `ap-southeast-1`):** Triển khai đồng bộ Express.js Serverless API và Neon PostgreSQL 16 tại cùng khu vực Singapore, tối ưu truy vấn `GET /player/venues/:id/availability` (giảm thời gian phản hồi thực tế từ `2396 ms` xuống `636 ms`).
3. **Tìm kiếm không dấu phía Client (`normalizeSearchText`):** Lọc ngay trên dữ liệu đã tải với `useMemo`, không gây giật lag hay spam request khi gõ từ khóa.
4. **Chuẩn hóa ngày địa phương (`yyyy-MM-dd`):** Sửa lỗi lệch ngày UTC trong khung `00:00–06:59` sáng Việt Nam ở cả `localMockAdapter` và 4 màn hình UI.

### 2.2. Số liệu đo thực tế (`2026-12-02`)
- **TypeScript (`npx tsc --noEmit`):** ✅ `0` lỗi.
- **Kiểm thử tự động (`npx vitest run --maxWorkers=2 --testTimeout=15000`):** ✅ **24/24 file test — 202/202 test case PASS (100%)**.
- **Production Build (`VITE_USE_MOCK_DB=true npm run build`):**
  - Thời gian build: **`18.77s`** (`2965` modules transformed).
  - Tổng dung lượng toàn bộ `dist/`: **`~2.17 MB`** (`91` file).
  - Kích thước các chunk trọng yếu:
    - Main entry (`index-CIhjW5WF.js`): **`195.90 kB`** (`62.24 kB` gzip)
    - Main CSS (`index-BMFWCW8R.css`): **`136.00 kB`** (`19.92 kB` gzip)
    - Leaflet Map chunk (`MapSearch-BWJsiVpZ.js` — lazy-loaded): **`161.08 kB`** (`51.05 kB` gzip)
    - `apiClient` + `localMockAdapter` (`apiClient-DV88IqR3.js`): **`96.19 kB`** (`29.94 kB` gzip)
    - Booking bundle (`booking-x2LB5dmJ.js`): **`67.09 kB`** (`19.73 kB` gzip)

---

## Phần 3. Đánh Giá Sử Dụng AI (Chương 9–10)

### 3.1. Công cụ & Phạm vi sử dụng AI
- **Phạm vi AI hỗ trợ:** Gợi ý tối ưu code-splitting, xây dựng bộ dữ liệu mẫu cục bộ (`localMockAdapter`) hỗ trợ kiểm thử tự động Frontend, thiết kế module Ghép kèo (`/#/match`), viết unit/integration test (`Vitest` + `@testing-library/react` + `Supertest`), rà soát lỗi tương phản/UI và tổng hợp tài liệu.
- **Tỷ lệ kiểm soát của nhóm:** Mọi tính năng và bản sửa lỗi đều được nhóm tự chạy kiểm thử thực tế trên trình duyệt (`KTPMUD-demo`) và xác nhận bằng bộ 202 test tự động trước khi đưa vào bài nộp.

### 3.2. Giới hạn & Rủi ro của AI đã phát hiện trong dự án
1. **Thiếu kiểm soát ngữ cảnh dữ liệu giữa các API/Component:** AI ban đầu sinh `parseBody` chỉ đọc `string` trong `FormData` mà bỏ qua `Blob` từ `PitchManagementTab`, khiến Tạo/Sửa Khu sân bị mất dữ liệu nhập.
2. **Bỏ sót phân quyền sở hữu (IDOR) khi mock nhanh:** Trong bản đầu của `localMockAdapter`, AI quên lọc `ownerUserId`, làm Chủ sân có thể xem/sửa sân của chủ khác; nhóm đã phát hiện khi test và yêu cầu tách quyền `403` cho Chủ sân 1 & Chủ sân 2.
3. **Lỗi UI/CSS đặc thù trình duyệt (Windows/Dark Mode):** AI gắn `text-white` trên `<select>` mà quên set `bg-white text-slate-900` cho `<option>`, thiếu `[color-scheme:dark]` cho `<input type="date">`, và dùng `toISOString().slice(0, 10)` gây lệch múi giờ UTC+7.
4. **Rủi ro dữ liệu cá nhân (PII):** AI có thể giữ lại họ tên thành viên khi đồng bộ từ repo demo sang repo công khai của lớp nếu không có bước kiểm tra ẩn danh bắt buộc sang MSSV.
5. **Kết luận kiểm soát:** Không giao toàn quyền cho AI; luôn kết hợp **review chéo**, **audit bảo mật**, **test trình duyệt thực tế** và **`validate_submission.py`** trước khi nộp.
