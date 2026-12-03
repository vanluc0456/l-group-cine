# CineFlow — Nền Tảng Xem Phim Miễn Phí Đa Thiết Bị (4K)

Dự án độc lập theo kiến trúc Monorepo TypeScript gồm:
- **`apps/api`**: Backend Fastify + Prisma (SQLite mặc định cho local, sẵn sàng chuyển PostgreSQL cho production) + Source Aggregator chống trùng lặp theo `tmdbId`.
- **`apps/web`**: Web App & Admin Dashboard (Next.js 15 + Tailwind CSS + HLS.js 4K Adaptive Bitrate).
- **`apps/mobile-tv`**: Ứng dụng Mobile (iOS/Android) & Android TV / Google TV (Expo + `react-native-video` ExoPlayer/AVPlayer 4K + D-pad Focus + QR Login).
- **`packages/shared-types` & `packages/api-client`**: Kiểu dữ liệu và API Client dùng chung.

## Khởi chạy nhanh trên máy cá nhân

```bash
cd /Users/vanluc/Downloads/cineflow
npm install
npm run db:setup
npm run dev
```

- **Web App:** http://localhost:3000
- **Admin Dashboard:** http://localhost:3000/admin
- **Backend API:** http://localhost:4000/health

### Tài khoản thử nghiệm có sẵn
- **Admin:** `admin@cineflow.app` / `admin123`
- **Người xem:** `demo@cineflow.app` / `demo123`

## Chạy app Mobile & Android TV

```bash
npm run dev:mobile-tv
```
Mở bằng Expo Go trên điện thoại hoặc build Android TV (`npm run android -w @cineflow/mobile-tv`).

## Kiểm tra & Build

```bash
npm test
npm run typecheck
npm run build
```
