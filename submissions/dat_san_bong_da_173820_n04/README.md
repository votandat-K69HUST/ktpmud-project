# Soccer Booker — dat_san_bong_da_173820_n04

> Hệ thống đặt sân bóng đá trực tuyến & ghép kèo giao hữu cho khu vực Hà Nội — giải quyết trùng lịch giờ vàng, minh bạch khung giờ trống và chuẩn hóa quy trình đặt cọc cho Khách đặt sân (`CLIENT`) và Chủ sân (`PITCH_OWNER`).

## 1. Giới thiệu sản phẩm
- **Bài toán / người dùng đích:** Thay thế quy trình đặt sân thủ công qua điện thoại/tin nhắn vốn dễ trùng lịch giờ vàng và thất lạc xác nhận đặt cọc. Phục vụ 2 nhóm người dùng chính: **Khách đặt sân (`CLIENT`)** và **Chủ sân (`PITCH_OWNER`)**.
- **Case study:** `CS-18` (`dat_san_bong_da`) — Học phần `ET3260 (KTPMUD)`, Lớp `173820`, Nhóm `N04`.
- **Liên kết sản phẩm & minh chứng:**
  - **Live Demo (Full-Stack PostgreSQL — Vercel + Neon):** https://soccer-booker-live.vercel.app/#/ (API Health: https://soccer-booker-api.vercel.app/api/v1/health)
  - **Kho mã nguồn triển khai Demo (GitHub):** https://github.com/votandat-K69HUST/KTPMUD-demo (và Pull Request nộp bài chính thức: https://github.com/fossbk-spec/ktpmud-project/pull/78)
  - **Khảo sát người dùng (Google Form):** https://docs.google.com/forms/d/e/1FAIpQLSdLfcBChaw678zjKpSEjtpaHi8TDD0rldwikwtzFKQyCy4i1g/viewform
  - **Video Demo hệ thống (5 phút 21 giây — Live DB Vercel + Neon):** https://drive.google.com/file/d/1cNYZyGkVRn_hOhrl9Gna-9XZ6mELhscF/view?usp=drive_link — trình diễn đầy đủ: Trang chủ, Hồ sơ/Ví khách hàng, Tìm sân & Bản đồ GPS, Đặt sân giữ chỗ 4h chống trùng real-time giữa 2 tài khoản, Chủ sân duyệt cọc & chốt hóa đơn kèm dịch vụ phát sinh, Lịch sân, CRUD Khu sân/Sân con/Dịch vụ và Ghép kèo giao hữu.
  - **Review chéo đúng phân công (`N04 → N18`, PR #64 — Nhóm 18 Badminton Connect):** [`report/ReviewCheo_N18.md`](report/ReviewCheo_N18.md) *(ngoài ra nhóm đã review bổ sung Nhóm 29 tại [PR #59](https://github.com/fossbk-spec/ktpmud-project/pull/59#issuecomment-7706153466))*
  - **Slide thuyết trình & Báo cáo cuối kỳ (Google Drive):** https://drive.google.com/drive/folders/1CNjH0hA3zIGN702AUMsHAH8pNq6qsxrR
  - **Báo cáo cuối kỳ (bản nộp tĩnh ≤ 10 MB):** `report/Bao_cao_cuoi_ky_Nhom_04.docx` (`3.06 MB`)
  - **Slide thuyết trình (bản nộp tĩnh ≤ 10 MB — `43` trang):** `slides/Soccer_Booker_N04_LaTeX_HUST.pdf` (`5.55 MB`) và `slides/Soccer_Booker_N04_LaTeX_HUST.pptx` (`9.28 MB`)
  - **Phiên bản & Tag chấm điểm:** `v1.0` *(gắn tag trên commit nộp bài cuối cùng)*
- **Tính năng chính của MVP (5 tính năng cốt lõi):**
  1. Xác thực & phân quyền (`CLIENT` / `PITCH_OWNER`): đăng ký, đăng nhập (có nút điền nhanh tài khoản Demo), quản lý hồ sơ, đổi mật khẩu và cách ly phiên làm việc theo tab.
  2. Tra cứu 10 cụm sân Hà Nội (15 sân con 5v5 / 7v7 / 11v11) theo từ khóa không dấu, quận/huyện và bản đồ GPS OpenStreetMap (Leaflet).
  3. Đặt sân theo 6 khung giờ chuẩn (`06:00–22:00`), chặn trùng lịch (anti double-booking), giữ chỗ 4 giờ có đồng hồ đếm ngược và báo chuyển khoản cọc.
  4. Cổng Chủ sân (`/#/admin`): quản lý cụm sân/sân con, cấu hình giá ngày thường/cuối tuần, xác nhận đơn cọc, chốt hóa đơn hoàn tất, xem lịch tuần, thống kê doanh thu & Audit Log (đã tách quyền `ownerUserId` chống IDOR).
  5. Bảng tin **Ghép kèo giao hữu (`/#/match`)**, đánh giá sau trận và bình luận hỏi đáp công khai trên từng sân.

## 2. Phạm vi MVP
| Trạng thái | Nội dung |
|---|---|
| ✅ Đã làm | Nhánh 1 (Auth/Profile/Password/Ví, đồng bộ Chủ sân dùng Trang chủ/Đặt sân/Ghép kèo như Client + cổng Quản lý sân riêng), Nhánh 2 (Tìm sân Hà Nội hiển thị ảnh & mô tả từ DB, Bản đồ GPS, Đặt sân giữ chỗ 4h chống trùng real-time, Lịch đầy đủ 7 ngày T2–CN, tự động khóa khung giờ đã qua theo giờ VN `UTC+7`, Báo cọc CK kèm ghi chú, Đánh giá & Bình luận, Hủy/Đổi lịch), Nhánh 4 (Cổng Chủ sân: quản lý & lưu ảnh/mô tả khu sân vào PostgreSQL, sân/giá/dịch vụ, khóa ca bảo trì, duyệt đơn & xem ghi chú cọc, chốt hóa đơn kèm dịch vụ đặt trước & phát sinh, trang Đánh giá & Phản hồi `/#/admin/feedback`, lịch tuần, thống kê tách riêng doanh thu sân/dịch vụ/từng dịch vụ & doanh thu theo tháng, chống IDOR `ownerUserId`, vá OWASP A05 `400 INVALID_ID`), Module Ghép kèo (`/#/match`, ẩn SĐT với khách chưa đăng nhập), Triển khai Live DB (`Vercel sin1 + Neon PostgreSQL V1–V10`), Quay **Video demo 5m21s**, Review chéo Nhóm 18 (`PR #64`) & Nhóm 29 (`PR #59`), **Code Freeze**, Kiểm thử (`212/212` FE + `9/9` BE = `221/221` PASS), Bộ hồ sơ cuối kỳ (`AI_USAGE.md`, `CONTRIBUTIONS.md`, `PHAN_BIEN.md`, `openapi.yaml`, `RTM.md`, `ADR.md`, `Survey_Report_Anonymized.md`, `ERD_Data_Dictionary.md`), Báo cáo Kiểm thử v1, Báo cáo Bảo mật–Hiệu năng–AI, Báo cáo cuối kỳ & Slide thuyết trình |
| 🚧 Đang làm | Hoàn thiện đồng bộ bộ tài liệu Mức Đạt & gắn tag `v1.0` trước `05/01/2027` |
| ⬜ Chưa làm | Bảo vệ trực tiếp trước giảng viên theo lịch Microsoft Teams |
| 🚫 Ngoài phạm vi | Thanh toán tự động qua cổng ngân hàng/VNPay thật (dùng mô phỏng đối soát cọc chuyển khoản thủ công) và module Giải đấu/BXH |

## 3. Kiến trúc & công nghệ
```mermaid
flowchart LR
  User["Người dùng (CLIENT / PITCH_OWNER)"] -->|"HTTPS (Vercel)"| SPA["React 19 + Vite 8 SPA (HashRouter)"]
  SPA -->|"REST API (HTTPS)"| API["Express.js 4 Serverless API (Vercel sin1)"]
  API -->|"pg Pool (SSL)"| PG[("Neon PostgreSQL 16 (ap-southeast-1, V1..V10)")]
```

- **Ngôn ngữ / Framework & phiên bản:** React 19, TypeScript 5, Vite 8 (`base: "./"`, `React.lazy` code-splitting), Tailwind CSS v4, Leaflet OpenStreetMap, TanStack React Query, Zod, Vitest 4; Backend Node.js 20 + Express 4 + `pg` (PostgreSQL).
- **Kiến trúc Production Full-Stack (Vercel + Neon PostgreSQL):**
  - **Frontend (`src/frontend/`):** Ứng dụng React 19 + TypeScript 5 + Vite 8 triển khai trên **Vercel** (`https://soccer-booker-live.vercel.app/#/`), gọi trực tiếp REST API qua HTTPS.
  - **Backend & CSDL (`src/demo_backend/`):** **Express.js 4 Serverless API** triển khai trên **Vercel Singapore (`sin1`)** kết nối tới **Neon PostgreSQL 16** (`ap-southeast-1`, SSL required) với đầy đủ schema `V1`–`V10` (bao gồm `match_posts`, `owner_bk`, dịch vụ sân `venue_services`, `booking_services`, ảnh & mô tả khu sân `pitch_complexes.description`/`image_url`), xác thực JWT thực thụ, ràng buộc chống double-booking vật lý `uq_booking_reserved_slot` và đồng bộ dữ liệu đa thiết bị theo thời gian thực.
  - **Chế độ xem trước cục bộ không cần cài DB:** Khi phát triển/chấm bài nhanh trên máy sạch chưa cài PostgreSQL, file `src/frontend/.env.example` mặc định kích hoạt bộ dữ liệu mẫu cục bộ (`localMockAdapter.ts` trên `localStorage`) để chạy giao diện trong 1 lệnh `npm run dev`; khi cấu hình `DATABASE_URL` và chạy `npm run dev:be`, hệ thống kết nối trực tiếp PostgreSQL.
- **Cấu trúc thư mục bài nộp:**
  - `package.json` — bộ script chuẩn hóa chạy từ thư mục gốc bài nộp (`install:all`, `dev`, `dev:be`, `build`, `test`, `db:setup`)
  - `AI_USAGE.md`, `CONTRIBUTIONS.md` & `PHAN_BIEN.md` — Khai báo sử dụng AI đầy đủ 4 mục chuẩn, bảng phân công/bằng chứng đóng góp cá nhân và hồ sơ trả lời phản biện (`✅ Hoàn thành`)
  - `src/frontend/` — mã nguồn React/Vite & bộ unit/integration tests (`26` file, `212` test cases)
  - `src/demo_backend/` — mã nguồn Express + `pg` Serverless API (`9` test tích hợp Vitest + Supertest) và bộ migration `sql/V1`–`V10`
  - `report/` — Báo cáo cuối kỳ (`Bao_cao_cuoi_ky_Nhom_04.docx`), Hướng dẫn sử dụng đầy đủ 2 vai trò (`Huong_dan_su_dung.md`), Báo cáo Review chéo đúng phân công (`ReviewCheo_N18.md`), Đặc tả API (`openapi.yaml`), Ma trận truy vết (`RTM.md`), Quyết định kiến trúc (`ADR.md`), ERD & Data Dictionary (`ERD_Data_Dictionary.md`), Báo cáo khảo sát ẩn danh (`Survey_Report_Anonymized.md`), thiết kế kỹ thuật (`demo_technical_design.md`), kế hoạch & báo cáo kiểm thử (`test_plan.md`, `Test_Report_v1.md`), báo cáo bảo mật–hiệu năng–AI (`Security_Performance_AI_Report.md`) và hướng dẫn triển khai CSDL (`DATABASE_DEPLOY_GUIDE.md`)
  - `slides/` — Slide thuyết trình (`Soccer_Booker_N04_LaTeX_HUST.pdf`, `Soccer_Booker_N04_LaTeX_HUST.pptx`)

### 3.1. Sơ đồ hệ thống (draw.io)
- Toàn bộ **13 sơ đồ** khớp hệ thống thực tế (1. C4 Level 1, 2. C4 Level 2 Container Full-Stack, 3. FDD, 4. DFD Level 0 & 1, 5. Use Case tổng thể, 6. Use Case Client, 7. Use Case Pitch Owner, 8. ERD PostgreSQL V1–V10, 9. Domain Class, 10. Trạng thái đơn đặt sân, 11–13. Sequence Diagrams cho Đặt sân/Cọc, Ghép kèo/Tương tác, và Lịch/Doanh thu) được hợp nhất trong tệp 13 tab **`Soccer_Booker_N04_All_Diagrams.drawio`**.
- **Liên kết xem trực tiếp trên web draw.io (công khai, không cần đăng nhập, đủ 13 tab):** https://viewer.diagrams.net/?nav=1&title=Soccer_Booker_N04_All_Diagrams.drawio#Uhttps%3A%2F%2Fraw.githubusercontent.com%2Fvotandat-K69HUST%2Fktpmud-project%2Fsubmit%2Fdat_san_bong_da-173820_n04%2Fsubmissions%2Fdat_san_bong_da_173820_n04%2Freport%2FSoccer_Booker_N04_All_Diagrams.drawio
- **Tệp nguồn `.drawio` trong repo:** [`report/Soccer_Booker_N04_All_Diagrams.drawio`](report/Soccer_Booker_N04_All_Diagrams.drawio)

## 4. Hướng dẫn cài đặt, chạy và kiểm thử
**Điều kiện tiên quyết:** `Node.js >= 20` và `npm >= 10` (có thể xem trước UI ngay trên máy sạch không cần cài PostgreSQL nhờ dữ liệu mẫu mặc định trong `src/frontend/.env.example`, hoặc kết nối PostgreSQL thật với `DATABASE_URL`; thời gian cài đặt ≤ 5 phút).

Tất cả lệnh cài đặt, chạy và kiểm thử được chuẩn hóa 1 lệnh từ **thư mục gốc bài nộp** (`submissions/dat_san_bong_da_173820_n04`):

```bash
# 1. Di chuyển vào thư mục gốc bài nộp
cd submissions/dat_san_bong_da_173820_n04

# 2. Cài đặt toàn bộ phụ thuộc (Frontend + Backend) bằng 1 lệnh
npm run install:all

# 3. Chạy ứng dụng Frontend cục bộ (mặc định dùng dữ liệu mẫu trong src/frontend/.env.example để xem trước UI không cần cài PostgreSQL)
npm run dev             # Truy cập http://localhost:5173/#/

# (Full-Stack PostgreSQL) Chạy Backend Express + PostgreSQL khi cấu hình DATABASE_URL trong src/demo_backend/.env
npm run dev:be

# 4. Chạy toàn bộ 221/221 kiểm thử tự động (212 Frontend + 9 Backend) bằng 1 lệnh
npm test

# 5. Kiểm tra build production Frontend
npm run build
```

**Dữ liệu giả lập đã seed sẵn (100% synthetic — Zero PII):**
- **Tập dữ liệu sân & dịch vụ:** `10` cụm sân bóng khu vực Hà Nội, `15` sân con đủ loại hình `5` / `7` / `11` người, `6` khung giờ chuẩn mỗi ngày (`06:00–22:00`), danh sách dịch vụ đi kèm (`Nước suối / Trà đá`, `Thuê bóng`, `Thuê áo pít + bóng thi đấu`, `Thuê trọng tài`), cùng các đơn đặt sân mẫu, đánh giá và bài đăng ghép kèo mẫu.
- **Tài khoản Demo** *(tất cả tài khoản Chủ sân đều dùng được giao diện Trang chủ, Đặt sân, Ghép kèo như Khách hàng và có thêm cổng Quản lý sân `/#/admin`)*:

| Vai trò | Email đăng nhập | Mật khẩu giả | Phạm vi & Dữ liệu giả đã seed sẵn |
|---|---|---:|---|
| Chủ sân Bách Khoa (`PITCH_OWNER`) | `owner_bk@soccerbooker.vn` | `Demo@123` | Quản lý Cụm 1 (Sân Bách Khoa — 4 sân 7v7, 4 dịch vụ đi kèm, đơn mẫu) + đầy đủ quyền `CLIENT` |
| Chủ sân 2 (`PITCH_OWNER`) | `owner2@soccerbooker.vn` | `Demo@123` | Quản lý Cụm 2–10 (9 cụm sân Hà Nội còn lại, 11 sân 5/7/11 người, dịch vụ nước uống, đơn mẫu) + đầy đủ quyền `CLIENT` |
| Khách hàng 1 (`CLIENT`) | `client@soccerbooker.vn` | `Demo@123` | Tài khoản khách đặt sân chính có sẵn lịch sử đơn đặt, đánh giá & bài ghép kèo mẫu |
| Khách hàng 2 (`CLIENT`) | `client2@soccerbooker.vn` | `Demo@123` | Tài khoản khách thứ hai phục vụ kiểm thử chống trùng lịch real-time & ghép kèo 2 chiều |

**Kịch bản sử dụng (≥ 3 kịch bản):**
1. **Kịch bản 1 — Tìm sân theo từ khóa & Bản đồ GPS:** Mở `/#/booking` → nhập từ khóa không dấu (`"bach khoa"`, `"my dinh"`) hoặc chuyển sang chế độ Bản đồ GPS → chọn marker sân → bấm *Đặt lịch* để xem 6 khung giờ còn trống.
2. **Kịch bản 2 — Đặt sân giữ chỗ 4 giờ & Báo chuyển khoản cọc:** Tại `/#/login`, bấm *Điền Khách hàng* và đăng nhập → chọn 1 khung giờ trống → xác nhận đặt sân → hệ thống chuyển sang `/#/checkout` hiển thị đồng hồ đếm ngược 4 giờ và thông tin STK mẫu → bấm *Xác nhận đã chuyển khoản cọc* (trạng thái đơn chuyển sang chờ chủ sân duyệt).
3. **Kịch bản 3 — Chủ sân duyệt cọc, chốt hóa đơn & xem doanh thu:** Đăng nhập bằng tài khoản *Chủ sân Bách Khoa* (`owner_bk@soccerbooker.vn` tại `/#/login`) → truy cập `/#/admin/orders` → bấm *Xác nhận đơn* cho đơn vừa cọc → bấm *Chốt hóa đơn* khi hoàn thành trận → kiểm tra doanh thu và Audit Log cập nhật tại `/#/admin`.
4. **Kịch bản 4 — Ghép kèo giao hữu:** Truy cập `/#/match` → đăng bài tìm đối thủ theo khu vực/trình độ hoặc gửi yêu cầu nhận kèo vào một bài đăng đang mở.

> **Tài liệu Hướng dẫn sử dụng chi tiết (đầy đủ mọi tính năng cho cả `CLIENT` và `PITCH_OWNER`):** xem tại [`report/Huong_dan_su_dung.md`](report/Huong_dan_su_dung.md).

## 5. Hướng phát triển Tuần 11–15
> Mốc nộp bản cuối tính tới **`23:59` Chủ nhật `20/12/2026`**; giảng viên gửi câu hỏi phản biện chậm nhất `22/12/2026`, nhóm nộp `PHAN_BIEN.md` trước `23:59` ngày `25/12/2026` và bảo vệ trực tiếp theo lịch MS Teams.

| Tuần | Mục tiêu | Đầu việc chính | Phụ trách (Mã thành viên) | Tiêu chí hoàn thành | Trạng thái |
|:---:|---|---|---|---|:---:|
| 11–12 (`25/11`) | Chốt MVP & CI | Khởi tạo Frontend React 19 + Vite 8 (`HashRouter` + bộ dữ liệu mẫu cục bộ `localMockAdapter`), hoàn thiện `README.md` 6 mục & `submission.json` (`CS-18`) | `173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3` | Demo live hoạt động ổn định, `validate_submission.py` `[PASSED]` | ✅ |
| 12–13 (`30/11`) | Kiểm thử & tích hợp | Audit toàn diện FE, bổ sung module Ghép kèo (`/#/match`), mở rộng kiểm thử tự động & viết `report/Test_Report_v1.md` | `173820_n04_tv3`, `173820_n04_tv1`, `173820_n04_tv2` | `npm test` (198/198) & `npm run build` pass; nộp `Test_Report_v1.md` | ✅ |
| 13–14 (`07/12`) | Bảo mật, hiệu năng & AI | Tách quyền `ownerUserId` chống IDOR, sửa 13 lỗi UI/UX, quét Zero PII/secret, đo hiệu năng `dist/` & viết `report/Security_Performance_AI_Report.md` | `173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3` | `24/24` file (`202/202` tests) pass, 0 PII/secret, hoàn thiện báo cáo bảo mật & AI | ✅ |
| 14–15 (`14/12`) | Review chéo, Live DB & Freeze | Triển khai Live Full-Stack DB (`Vercel sin1 + Neon`), quay **video demo 5m21s**, tối ưu & vá bảo mật (`212` FE + `9` BE tests), hoàn tất **review chéo Nhóm 18 (`PR #64`)** & **Nhóm 29 (`PR #59`)** cùng **Code Freeze** | `173820_n04_tv2`, `173820_n04_tv3`, `173820_n04_tv1` | Có link Live DB demo, video demo 5m21s, báo cáo review chéo `PR #64` (`ReviewCheo_N18.md`) & `PR #59`, code freeze | ✅ |
| 15–16 (`20/12`) | Nghiệm thu & bảo vệ | Đồng bộ Báo cáo cuối kỳ (`N = 10` Client, Mục 4.4 Bảo mật–AI, `221` test cases, Slide `43` trang), bổ sung `Huong_dan_su_dung.md` (2 actor), cập nhật PR #78 xanh CI & nộp PDF đánh giá cuối kỳ trên MS Teams; chuẩn bị phản biện (`22–25/12`) | `173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3` | PR cuối xanh CI + nộp PDF Teams trước `20/12` + nộp `PHAN_BIEN.md` trước `25/12` | ✅ |

## 6. Nhóm & tuân thủ
- **Mã nhóm:** `173820_n04` (Lớp `173820`, Nhóm `N04`)
- **Bảng thành viên (ẩn danh hoàn toàn MSSV & họ tên theo quy định repo công khai; bảng đối chiếu đầy đủ nộp riêng trong PDF MS Teams):**

| Mã thành viên | Vai trò | Phạm vi phụ trách chính |
|:---:|---|---|
| `173820_n04_tv1` | Nhóm trưởng / Kiến trúc sư | Kiến trúc hệ thống, `localMockAdapter`, thiết kế CSDL PostgreSQL & bảo mật RBAC/IDOR |
| `173820_n04_tv2` | Kỹ sư Frontend | Giao diện React/Vite, Bản đồ GPS Leaflet, module Ghép kèo & tối ưu hiệu năng |
| `173820_n04_tv3` | Phân tích nghiệp vụ & SQA | Đặc tả yêu cầu (SRS/Use Case), kiểm thử tự động/thủ công, khảo sát người dùng & báo cáo |

- **Zero PII/PHI:** Xác nhận 100% tài khoản, số điện thoại, số tài khoản ngân hàng, đánh giá và đơn đặt sân trong hệ thống là **dữ liệu synthetic/mô phỏng**. Không commit file `.env`, khóa API hay dữ liệu cá nhân thật.
- **Công cụ AI đã dùng & phạm vi:** Sử dụng trợ lý AI hỗ trợ tối ưu code-splitting, viết test case tự động, rà soát bảo mật/hiệu năng và định dạng tài liệu; toàn bộ mã nguồn, kết quả kiểm thử và số liệu báo cáo đều được các thành viên tự chạy xác minh.
- **Dữ liệu lớn (>10MB):** Không có file vượt quá 10 MB trong thư mục bài nộp (báo cáo `.docx` `3.06 MB`, slide PDF `5.55 MB`, PPTX `9.28 MB`).
