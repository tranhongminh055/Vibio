# VIBIO — Nền tảng xem phim trực tuyến miễn phí

**VIBIO** là ứng dụng web xem phim trực tuyến theo phong cách điện ảnh hiện đại, cho phép người dùng khám phá và thưởng thức trực tiếp kho phim điện ảnh, phim bộ, anime, thiếu nhi và truyền hình **không cần đăng ký/đăng nhập tài khoản** và **hoàn toàn miễn phí (không mua bán gói cước)**.

---

## Mục lục
- [Tính năng nổi bật](#tính-năng-nổi-bật)
- [Công nghệ sử dụng](#công-nghệ-sử-dụng)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Danh sách trang & Định tuyến (Routes)](#danh-sách-trang--định-tuyến-routes)
- [Hướng dẫn cài đặt & Chạy phát triển](#hướng-dẫn-cài-đặt--chạy-phát-triển)
- [Build & Deploy lên Firebase Hosting](#build--deploy-lên-firebase-hosting)
- [Backend API (Tùy chọn)](#backend-api-tùy-chọn)

---

## Tính năng nổi bật

- **Landing Page điện ảnh giàu hiệu ứng (`LandingPage`)**:
  - Video nền trailer tự động phát kèm nút bật/tắt âm thanh, thanh tiến trình cuộn trang, ánh sáng spotlight theo con trỏ chuột (`--mx`, `--my`) và các quầng sáng chuyển động.
  - Bộ đếm số liệu động (`useCountUp`) khi cuộn vào khung nhìn, băng chuyền poster vô hạn 2 chiều (3D Marquee), lưới tính năng Bento Grid có hiệu ứng sóng âm và Scroll Reveal (`IntersectionObserver`).
  - Khối **Khám phá chuyên mục** dạng tab tương tác với thẻ poster 3D, phần giới thiệu trải nghiệm miễn phí (không thu phí) và FAQ Accordion.
- **Trang chủ kho phim phong phú (`HomePage`)**:
  - Hero Banner kèm video nền trailer, điều khiển âm lượng và truy cập nhanh vào phim nổi bật.
  - **7 hàng phim cuộn ngang** (nút điều hướng trái/phải, skeleton loading, badge tập/chất lượng): *Độc Quyền & Bom Tấn VIBIO*, *Mới Cập Nhật Hôm Nay*, *Phim Điện Ảnh Tuyển Chọn*, *Phim Bộ Đang Hot*, *Anime & Hoạt Hình*, *Phim Việt & Galaxy Play*, *Kinh Dị & Giật Gân*.
  - Thanh tìm kiếm tức thì kết hợp kho phim nội bộ (`CURATED_MOVIES`) và API tìm kiếm của PhimAPI (debounce `300ms`).
- **Trang Danh mục & Tìm kiếm nâng cao (`CategoryPage`)**:
  - Hỗ trợ đầy đủ các chuyên mục: *Phim Bộ*, *Phim Điện Ảnh*, *Galaxy Play*, *Phim Top Trend / Xu Hướng*, *Phim Hành Động*, *Truyền hình*, *HBO GO*, *Thiếu nhi*.
  - Tích hợp sẵn nhiều series/phim nổi bật (*Resident Evil 1–7 & 2026*, *World War Z*, *Train to Busan*, *Cyberpunk: Edgerunners Phần 1–2*, *Invincible Phần 1–4*, *Kaito Kid & Kaito 1412*, *Sword Art Online Phần 1–3 & Movies*, *Thám Tử Lừng Danh Conan*, *Attack on Titan*, *John Wick 1–4*...).
  - Phân trang (`Trang trước` / `Trang sau`) và ô **Lọc nhanh phim** tìm kiếm xuyên suốt cả kho phim tuyển chọn, trang hiện tại lẫn API PhimAPI.
- **Trình phát phim đa nguồn (`WatchPage`)**:
  - Tự động hiển thị đúng tiêu đề, tên gốc, năm phát hành, chất lượng, ngôn ngữ, mô tả, poster và `document.title` cho từng bộ phim (bao gồm dữ liệu động theo slug `vn-*` từ PhimAPI).
  - Bộ chọn **Phần & Tập** trực quan cho các series nhiều phần/nhiều tập (*Cyberpunk: Edgerunners*, *Invincible*, *Kaito Kid*, *Sword Art Online*...).
  - Hỗ trợ bộ chọn độ phân giải và phát kênh truyền hình (VTV1–VTV9).
- **Desktop Frame Layout trên Mobile (`FrameLayout`)**:
  - Khóa khung thiết kế chuẩn `1280px` (`<meta name="viewport" content="width=1280, user-scalable=yes">` kết hợp tự động co tỷ lệ qua `FrameLayout`), giúp website hiển thị trên điện thoại giữ nguyên bố cục máy tính mà không bị vỡ hàng/vỡ cột.

---

## Công nghệ sử dụng

### Frontend (`vibio-app/`)
- **Core**: `React 18` (`^18.3.1`), `React Router DOM 6` (`^6.30.4`), `Vite 5` (`^5.4.10`)
- **Video & UI**: `hls.js` (`^1.6.16`), `lucide-react` (`^1.17.0`), CSS thuần với biến thiết kế & keyframe animations
- **Dịch vụ & API nội dung**:
  - `PhimAPI` (`phimapi.com`, `phimimg.com`, `player.phimapi.com`)
  - `Ophim` (`ophim1.com`) & `NguonC` (`phim.nguonc.com`) (tổng hợp dữ liệu bổ sung trong `WatchPage`)
- **Hosting & SDK**: `Firebase` (`^11.10.0`), triển khai qua **Firebase Hosting** (`vibio-6d50b`)

### Backend tùy chọn (`vibio-app/server/`)
- **Runtime & Framework**: `Node.js`, `Express` (`^4.18.2`), `CORS`, `dotenv`
- **Database**: `MySQL` (`mysql2`, `mysql`) và hỗ trợ song song `Microsoft SQL Server` (`mssql`)
- **Bảo mật**: `bcryptjs`, `jsonwebtoken`

---

## Cấu trúc thư mục

```text
G:\VIBIO
├── ReadMe.md                          # Tài liệu hướng dẫn dự án
└── vibio-app/                         # Mã nguồn chính của ứng dụng
    ├── index.html                     # HTML entry (viewport 1280px cho desktop frame)
    ├── package.json                   # Scripts & dependencies frontend
    ├── vite.config.js                 # Cấu hình Vite (dev server port 5174)
    ├── eslint.config.js               # Cấu hình ESLint (React + Hooks + Refresh)
    ├── firebase.json                  # Cấu hình Firebase Hosting / Functions / Firestore
    ├── .firebaserc                    # Liên kết project Firebase (vibio-6d50b)
    ├── public/                        # Tài nguyên tĩnh (posters, SVG, video trailer nền)
    ├── src/
    │   ├── App.jsx                    # Khai báo router và bọc toàn bộ với FrameLayout
    │   ├── main.jsx                   # Điểm khởi chạy React
    │   ├── index.css                  # Biến màu, reset CSS, modal styles
    │   ├── firebase.js                # Khởi tạo Firebase app/analytics/auth/firestore
    │   ├── components/
    │   │   ├── FrameLayout.jsx        # Khung giữ bố cục desktop trên màn hình hẹp/mobile
    │   │   └── FrameLayout.css
    │   ├── data/
    │   │   ├── movieCatalog.js        # Kho phim tuyển chọn (CURATED_MOVIES, CONAN_CURATED) & helper PhimAPI
    │   │   ├── attackOnTitanData.js   # Dữ liệu các mùa/tập Attack on Titan
    │   │   ├── saoData.js             # Dữ liệu Sword Art Online
    │   │   └── attackData.js
    │   └── pages/
    │       ├── LandingPage.jsx        # Trang giới thiệu đầu tiên (animated landing page)
    │       ├── LandingPage.css
    │       ├── HomePage.jsx           # Trang chủ với Hero + 7 hàng phim + tìm kiếm live
    │       ├── HomePage.css
    │       ├── CategoryPage.jsx       # Trang danh mục phim, phân trang & lọc nhanh toàn cục
    │       └── WatchPage.jsx          # Trang xem phim, chọn phần/tập, thông tin chi tiết
    │       └── WatchPage.css
    ├── functions/                     # Cloud Functions for Firebase (template)
    └── server/                        # Backend Express API & scripts CSDL (tùy chọn)
        ├── server.js
        ├── db.js
        ├── init-db.js
        ├── seed-db.js
        ├── check-db.js
        └── test-mysql.js
```

---

## Danh sách trang & Định tuyến (Routes)

Tất cả các đường dẫn đều được bọc trong `FrameLayout` tại `vibio-app/src/App.jsx` và cho phép truy cập trực tiếp (không yêu cầu đăng nhập):

| Đường dẫn | Component / Chức năng |
| :--- | :--- |
| `/` | `LandingPage` — Trang giới thiệu VIBIO có animation & hiệu ứng |
| `/home` | `HomePage` — Trang chủ kho phim, tìm kiếm và các hàng phim theo chủ đề |
| `/watch/:id` | `WatchPage` — Trình phát phim (hỗ trợ ID nội bộ, slug `vn-*`, `cp-*`, `sao-*`, `aot-*`, kênh `900`–`908`) |
| `/series` | `CategoryPage` (*Phim Bộ*) |
| `/movies` | `CategoryPage` (*Phim Điện Ảnh*) |
| `/galaxy` | `CategoryPage` (*Galaxy Play*) |
| `/tv-shows` | `CategoryPage` (*Phim Xu Hướng*) |
| `/events` | `CategoryPage` (*Phim Hành Động*) |
| `/sports` | `CategoryPage` (*Phim Xu Hướng*) |
| `/tv` | `CategoryPage` (*Truyền hình*) |
| `/hbo` | `CategoryPage` (*HBO GO*) |
| `/kids` | `CategoryPage` (*Thiếu nhi* — Kaito Kid, Sword Art Online, Conan, Hoạt hình...) |
| `*` | Tự động điều hướng về `/` |

---

## Hướng dẫn cài đặt & Chạy phát triển

### 1. Cài đặt phụ thuộc
```powershell
cd g:\VIBIO\vibio-app
npm install
```

### 2. Chạy riêng Frontend (Khuyên dùng)
Frontend không phụ thuộc backend để duyệt và xem phim từ PhimAPI:
```powershell
cd g:\VIBIO\vibio-app
npm run dev:frontend
```
Truy cập trình duyệt tại `http://localhost:5174`.

### 3. Chạy đồng thời cả Frontend + Backend Express
```powershell
cd g:\VIBIO\vibio-app
npm run dev
```
Lệnh trên sử dụng `concurrently` để khởi chạy song song backend (`http://localhost:3001`) và frontend (`http://localhost:5174`).

### 4. Kiểm tra mã nguồn & Build production
```powershell
cd g:\VIBIO\vibio-app
npm run lint
npm run build
```
Bản build hoàn chỉnh sẽ được xuất ra thư mục `vibio-app/dist/`.

---

## Build & Deploy lên Firebase Hosting

Dự án được cấu hình sẵn trong `vibio-app/firebase.json` (thư mục public là `dist`, rewrite `**` -> `/index.html`) và `vibio-app/.firebaserc` (project ID: `vibio-6d50b`).

```powershell
cd g:\VIBIO\vibio-app
npm run build
firebase deploy --only hosting
```

> Lưu ý: Nếu chưa đăng nhập Firebase CLI trên máy, chạy `firebase login` trước khi deploy. Để deploy cả Hosting, Functions và Firestore, dùng `firebase deploy`.

---

## Backend API (Tùy chọn)

Thư mục `vibio-app/server/` chứa server Express phục vụ các API dự phòng/quản trị (không bắt buộc cho luồng xem phim công khai trên Hosting).

### Cài đặt & Chạy độc lập
```powershell
cd g:\VIBIO\vibio-app\server
npm install
npm run dev
```

### Cấu hình biến môi trường (`vibio-app/server/.env`)
```env
DB_TYPE=mysql
DB_HOST=localhost
DB_USER=vibio_user
DB_PASSWORD=your_db_password
DB_NAME=vibio_db
PORT=3001
JWT_SECRET=your_jwt_secret
```

### Khởi tạo cơ sở dữ liệu (MySQL)
```sql
CREATE DATABASE vibio_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'vibio_user'@'localhost' IDENTIFIED BY 'your_db_password';
GRANT ALL PRIVILEGES ON vibio_db.* TO 'vibio_user'@'localhost';
FLUSH PRIVILEGES;
```
Chạy script khởi tạo bảng và dữ liệu mẫu từ `vibio-app/server/`:
```powershell
node init-db.js
node seed-db.js
```

### Các endpoint hiện có trong `server.js`
- `GET /` — Trang thông tin trạng thái backend
- `GET /api/health` — Kiểm tra trạng thái server (`{ status: "ok" }`)
- `POST /api/register`, `POST /api/login` — API tài khoản với `bcryptjs` + `jsonwebtoken` (đồng bộ MySQL & SQL Server)
- `POST /api/devices`, `GET /api/devices/:userId`, `DELETE /api/devices/:userId/:deviceId` — Quản lý thiết bị trong MySQL
