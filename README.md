# Rượu Cô Đào (`ruou-co-dao`)

Website giới thiệu và đặt hàng trực tuyến cho **Rượu Cô Đào** — rượu gạo truyền thống nấu thủ công (30°, 40°, 50°).

- **Website trực tuyến:** https://atp-201.github.io/ruou-co-dao/

## Cấu trúc dự án

- `index.html` — Trang chủ giới thiệu thương hiệu & sản phẩm nổi bật
- `gioi-thieu.html` — Câu chuyện thương hiệu, quy trình 4 bước, hướng dẫn bảo quản & FAQ
- `san-pham.html` — Bảng giá chi tiết 30° / 40° / 50° & form đặt hàng tính tạm tính tự động
- `cam-nang.html` — Cẩm nang chọn độ rượu, công cụ tính tỷ lệ ngâm 7 loại dược liệu/trái cây & hướng dẫn bảo quản
- `lien-he.html` — Kênh Zalo, Facebook, TikTok, bản đồ Google Maps (xã Bảo Lâm 5, tỉnh Lâm Đồng) & form đặt hàng
- `web-khac.html` — Hệ sinh thái công cụ web miễn phí & mã QR ủng hộ
- `css/style.css` — Giao diện Fresh Green, Dark Mode & Responsive
- `js/main.js` — Header/Footer dùng chung, Dark Mode, Lightbox, trình phát nhạc, hiệu ứng cuộn nối tiếp và gửi đơn hàng qua Google Apps Script
- `docs/google-apps-script-bao-don.gs` — Mẫu mã Google Apps Script lưu Google Sheets và báo đơn tự động qua Gmail / Telegram
- `sitemap.xml`, `robots.txt` — Tối ưu lập chỉ mục SEO

## Xem thử cục bộ

Có thể mở trực tiếp `index.html` hoặc chạy máy chủ tĩnh:

```bash
python -m http.server 8000
```
