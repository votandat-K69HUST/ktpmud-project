# Bảng Phân Công & Bằng Chứng Đóng Góp Cá Nhân (`CONTRIBUTIONS.md`)

> **Học phần:** Kỹ thuật Phần mềm Ứng dụng (`ET3260`) — Lớp `173820`, Nhóm `N04` (`173820_n04`)  
> **Đề tài:** Soccer Booker (`CS-18` / `dat_san_bong_da`)  
> **Lưu ý quyền riêng tư:** Trên repo công khai `fossbk-spec/ktpmud-project`, nhóm sử dụng mã định danh ẩn danh theo vai trò và mã thành viên ẩn danh trong `submission.json` (`173820_n04_tv1`, `173820_n04_tv2`, `173820_n04_tv3`), không công khai MSSV, họ tên thật hay email cá nhân (bảng đối chiếu đầy đủ nộp riêng trong PDF MS Teams).

---

## 1. Phân công vai trò & phạm vi chịu trách nhiệm

| Mã thành viên | Vai trò chính | Phạm vi phụ trách trong vòng đời SDLC | Artifact / Module chịu trách nhiệm chính |
|:---:|---|---|---|
| **`173820_n04_tv1`** | Nhóm trưởng / Kiến trúc sư Hệ thống & Backend | Thiết kế kiến trúc tổng thể (C4/Layered), thiết kế CSDL PostgreSQL (`V1`–`V10`), xây dựng `demo_backend` Express Serverless + bộ mock kiểm thử `localMockAdapter`, triển khai Vercel + Neon PostgreSQL, phân quyền RBAC & chống IDOR, điều phối PR #78 | `src/demo_backend/`, `src/demo_backend/sql/V1..V10`, `src/frontend/src/shared/api/localMockAdapter.ts`, `report/ERD_Data_Dictionary.md`, `report/ADR.md`, `report/openapi.yaml`, `report/DATABASE_DEPLOY_GUIDE.md` |
| **`173820_n04_tv2`** | Kỹ sư Frontend & UI/UX | Phát triển giao diện React 19 + TypeScript + Tailwind v4, tìm kiếm sân & bản đồ GPS Leaflet, lịch đặt sân 7 ngày (`DateSelector`), luồng Checkout 4h & báo cọc, module Ghép kèo (`/#/match`), Cổng Chủ sân (`AdminDashboardPage`, `OrdersPage`, `FieldSchedulePage`, `AdminFeedbackPage`, `PitchManagementTab`) | `src/frontend/src/pages/`, `src/frontend/src/features/booking/`, `src/frontend/src/features/venue/`, `src/frontend/src/features/matchmaking/`, `src/frontend/src/features/statistics/`, `src/frontend/src/layouts/` |
| **`173820_n04_tv3`** | Phân tích nghiệp vụ (BA) & Đảm bảo chất lượng (SQA) | Đặc tả yêu cầu (SRS, 12 Use Case, RTM), thiết kế & thực thi bộ kiểm thử tự động/thủ công (`212` FE tests + `9` BE tests = `221` tests), tổ chức khảo sát người dùng MVP (`N = 10` Client, Google Form), quay video demo 5p21s, tổng hợp báo cáo cuối kỳ & slide thuyết trình (`43` trang) | `report/Test_Report_v1.md`, `report/test_plan.md`, `report/Security_Performance_AI_Report.md`, `report/RTM.md`, `report/Survey_Report_Anonymized.md`, `report/Huong_dan_su_dung.md`, `report/Bao_cao_cuoi_ky_Nhom_04.docx`, `slides/`, `AI_USAGE.md` |

---

## 2. Bằng chứng đóng góp theo mốc Commit / PR thực tế

> **Lưu ý quy trình Git của nhóm:** Nhóm phát triển và review mã nguồn trên kho phát triển (`KTPMUD-demo`, nhánh `main` và `live-db-demo`), sau đó đại diện nhóm trưởng tổng hợp gói sạch qua `validate_submission.py` và đẩy lên nhánh nộp bài `submit/dat_san_bong_da-173820_n04` (PR #78 trên `fossbk-spec/ktpmud-project`).

| Giai đoạn / Tuần | Commit đại diện (PR #78 / `live-db-demo`) | Hạng mục hoàn thành | Thành viên thực hiện & kiểm duyệt |
|---|---|---|---|
| **Tuần 11–12** (`25/11`) | PR #78 (initial) / `a9bb561` | Khởi tạo Frontend React 19 + Vite 8 (`HashRouter` + bộ dữ liệu mẫu cục bộ `localMockAdapter`), chuẩn hóa `README.md` 6 mục & `submission.json` (`CS-18`), đạt CI `[PASSED]` | `173820_n04_tv1` (kiến trúc & CI), `173820_n04_tv2` (UI đặt sân/bản đồ), `173820_n04_tv3` (tài liệu thiết kế & test plan) |
| **Tuần 13** (`30/11`) | `a9bb561`, `69bf124` | Hoàn thiện module Ghép kèo (`/#/match`), tab Đổi mật khẩu khách hàng, `198/198` unit/integration tests & `report/Test_Report_v1.md` | `173820_n04_tv2` (UI Ghép kèo), `173820_n04_tv3` (test cases & `Test_Report_v1.md`), `173820_n04_tv1` (review & API adapter) |
| **Tuần 14** (`02–06/12`) | `18e75fc`, `30efc1f`, `66ef3fa`, `4001cda`, `1f91918`, `c50ef2a` | Phân quyền RBAC/IDOR `ownerUserId`, tách phiên `sessionStorage`, `Security_Performance_AI_Report.md`; triển khai Live DB Vercel + Neon (`V1`–`V9`), dịch vụ sân & chốt hóa đơn; khảo sát Google Form `N = 10` Client | `173820_n04_tv1` (DB `V1–V9`, Vercel/Neon deploy, RBAC), `173820_n04_tv2` (Settle modal & dịch vụ UI), `173820_n04_tv3` (khảo sát MVP, quay video demo 5p21s, báo cáo bảo mật & AI) |
| **Tuần 14–15** (`07–08/12`) | `995e14e`, `8a0ed8f`, `92fae7b`, `e3120af`, `2c636fe` | Sửa lịch đặt sân đủ 7 ngày (`CN`), khóa ca bảo trì, hiển thị dịch vụ đặt trước & ghi chú cọc bên Chủ sân, tách doanh thu tiền sân/dịch vụ & theo tháng, trang Feedback Chủ sân (`/#/admin/feedback`), lưu ảnh/mô tả khu sân vào DB (`V10`), đồng bộ giao diện Chủ sân + Client | `173820_n04_tv1` (`compat.routes.js`, `V10`, Neon migration), `173820_n04_tv2` (`DateSelector`, `AdminFeedbackPage`, 3 component biểu đồ doanh thu, `PlayerNavBar`/`AdminSideBar`), `173820_n04_tv3` (test `208` FE + `7` BE, đồng bộ báo cáo & slide) |
| **Tuần 15–16** (`10–16/12`) | `7492368`, `ad26de3`, `0042aee`, `e44407e` & bản cuối trước `20/12` | Hoàn thiện bộ hồ sơ kiểm định cuối kỳ (`AI_USAGE.md`, `CONTRIBUTIONS.md`, `openapi.yaml`, `RTM.md`, `ADR.md`, `Survey_Report_Anonymized.md`, `ERD_Data_Dictionary.md`, `Huong_dan_su_dung.md`), tối ưu `sin1` + vá OWASP A05/khóa ca đã qua/ẩn SĐT ghép kèo (`212` FE + `9` BE = `221` tests), hoàn tất **Review chéo đúng phân công Nhóm 18** (`report/ReviewCheo_N18.md` — PR #64) và review bổ sung Nhóm 29 ([PR #59](https://github.com/fossbk-spec/ktpmud-project/pull/59#issuecomment-7706153466)), **Code Freeze** & đồng bộ Báo cáo cuối kỳ theo góp ý giảng viên | Cả 3 thành viên cùng rà soát, đối chiếu số liệu, review chéo và kiểm tra link công khai |

---

## 3. Cam kết đóng góp cá nhân khi bảo vệ & phản biện

- Mỗi thành viên nắm rõ và có thể giải thích trực tiếp phần thiết kế, mã nguồn, cơ sở dữ liệu, API và kết quả kiểm thử thuộc phạm vi phụ trách của mình.
- Ở giai đoạn phản biện (`22/12 – 25/12/2026`), mỗi thành viên sẽ tự viết phần trả lời câu hỏi được giao trong `PHAN_BIEN.md` đúng quy định tại Mục IX.
