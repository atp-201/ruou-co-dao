/**
 * GOOGLE APPS SCRIPT – LƯU ĐƠN HÀNG & BÁO ĐƠN TỰ ĐỘNG CHO RƯỢU CÔ ĐÀO
 * -------------------------------------------------------------------
 * Tính năng:
 * 1. Ghi đơn hàng vào Google Sheet (giữ nguyên tương thích 6 cột đầu A-F + bổ sung cột G-I).
 * 2. Gửi Email HTML tự động về Gmail ngay khi có đơn mới (có nút bấm Gọi & mở Zalo khách).
 * 3. Tùy chọn gửi tin nhắn tức thì qua Telegram Bot (chỉ cần điền Token & Chat ID nếu dùng).
 * 4. Có sẵn hàm testThongBaoDonHang() để bấm Chạy thử ngay trong trình soạn thảo.
 *
 * Cách cài đặt (mất ~2 phút):
 * 1. Mở file Google Sheet đang lưu đơn hàng Rượu Cô Đào -> Tiện ích mở rộng -> Apps Script.
 * 2. Dán toàn bộ mã này thay cho mã cũ -> bấm Lưu (Ctrl + S).
 * 3. Chọn hàm `testThongBaoDonHang` ở thanh trên cùng -> bấm Chạy -> Cấp quyền gửi email.
 * 4. Bấm Triển khai (Deploy) -> Quản lý các bản triển khai -> bấm biểu tượng Cây bút (Chỉnh sửa)
 *    -> Chọn "Phiên bản mới" -> Triển khai (giữ nguyên URL cũ, KHÔNG cần sửa lại js/main.js!).
 */

// === CẤU HÌNH NHẬN THÔNG BÁO ===
// Để trống "" sẽ tự gửi về chính Gmail chủ sở hữu Google Sheet này.
// Nếu muốn gửi thêm cho người khác, điền cách nhau bằng dấu phẩy: "email1@gmail.com,email2@gmail.com"
const NOTIFY_EMAIL = "";

// Tùy chọn Telegram (để trống "" nếu chỉ cần báo qua Gmail)
const TELEGRAM_BOT_TOKEN = "";
const TELEGRAM_CHAT_ID = "";

// Tên trang tính (để trống "" sẽ tự lấy trang tính đầu tiên)
const SHEET_NAME = "";

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);

  try {
    const p = (e && e.parameter) ? e.parameter : {};
    const now = Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss");

    const order = {
      time: now,
      name: (p.name || "").trim(),
      phone: (p.phone || "").trim(),
      address: (p.address || "").trim(),
      product: (p.product || "").trim(),
      note: (p.note || "").trim(),
      packaging: (p.packaging || "").trim(),
      quantity: (p.quantity || "").trim(),
      packSummary: (p.packSummary || "").trim(),
      estimatedTotal: (p.estimatedTotal || "").trim()
    };

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = SHEET_NAME ? ss.getSheetByName(SHEET_NAME) : ss.getSheets()[0];

    // Giữ nguyên thứ tự 6 cột đầu (A-F) để không lệch dữ liệu cũ, thêm cột G-I chi tiết hơn
    sheet.appendRow([
      order.time,
      order.name,
      "'" + order.phone, // Thêm dấu ' để Google Sheets không mất số 0 đầu
      order.address,
      order.product,
      order.note,
      order.packSummary || order.packaging,
      order.quantity,
      order.estimatedTotal
    ]);

    // Gửi thông báo (bọc try/catch riêng để nếu lỗi mạng vẫn không làm mất đơn)
    try {
      sendEmailNotification(order, ss.getUrl());
    } catch (mailErr) {
      console.error("Lỗi gửi Email báo đơn:", mailErr);
    }

    try {
      sendTelegramNotification(order);
    } catch (tgErr) {
      console.error("Lỗi gửi Telegram báo đơn:", tgErr);
    }

    return ContentService
      .createTextOutput("success")
      .setMimeType(ContentService.MimeType.TEXT);
  } catch (err) {
    console.error("Lỗi xử lý đơn hàng:", err);
    return ContentService
      .createTextOutput("error: " + err.message)
      .setMimeType(ContentService.MimeType.TEXT);
  } finally {
    lock.releaseLock();
  }
}

function sendEmailNotification(order, sheetUrl) {
  const recipient = NOTIFY_EMAIL || Session.getEffectiveUser().getEmail();
  if (!recipient) return;

  const cleanPhone = order.phone.replace(/[^\d+]/g, "");
  const zaloPhone = cleanPhone.replace(/^\+84/, "0");
  const qtyLabel = order.packSummary || (order.quantity ? order.quantity + " lít" : "");
  const subject = "🛒 [Đơn mới Rượu Cô Đào] " + order.name + " – " + order.product + (qtyLabel ? " (" + qtyLabel + ")" : "");

  const plainBody = [
    "ĐƠN HÀNG MỚI TỪ WEBSITE RƯỢU CÔ ĐÀO",
    "------------------------------------",
    "Thời gian: " + order.time,
    "Khách hàng: " + order.name,
    "Số điện thoại: " + order.phone,
    "Zalo khách: https://zalo.me/" + zaloPhone,
    "Địa chỉ: " + order.address,
    "Sản phẩm: " + order.product,
    qtyLabel ? "Quy cách: " + qtyLabel : "",
    order.estimatedTotal ? "Tạm tính: " + order.estimatedTotal : "",
    "Ghi chú: " + (order.note || "(Không có)"),
    "------------------------------------",
    "Xem danh sách đơn hàng: " + sheetUrl
  ].filter(Boolean).join("\n");

  const esc = (str) => String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

  const htmlBody = `
    <div style="font-family:Segoe UI,Arial,sans-serif;max-width:560px;margin:0 auto;border:1px solid #d4f1db;border-radius:12px;overflow:hidden;background:#ffffff;">
      <div style="background:#1e6b35;color:#ffffff;padding:16px 20px;">
        <h2 style="margin:0;font-size:18px;">🛒 Đơn hàng mới – Rượu Cô Đào</h2>
        <p style="margin:4px 0 0;font-size:13px;opacity:.9;">Thời gian: ${esc(order.time)}</p>
      </div>
      <div style="padding:18px 20px;color:#1a2e1e;font-size:14px;line-height:1.6;">
        <table style="width:100%;border-collapse:collapse;">
          <tr><td style="padding:6px 0;color:#4a6651;width:130px;">Khách hàng:</td><td style="padding:6px 0;font-weight:700;">${esc(order.name)}</td></tr>
          <tr><td style="padding:6px 0;color:#4a6651;">Điện thoại:</td><td style="padding:6px 0;font-weight:700;"><a href="tel:${esc(cleanPhone)}" style="color:#1e6b35;text-decoration:none;">${esc(order.phone)}</a></td></tr>
          <tr><td style="padding:6px 0;color:#4a6651;">Địa chỉ:</td><td style="padding:6px 0;">${esc(order.address)}</td></tr>
          <tr><td style="padding:6px 0;color:#4a6651;">Sản phẩm:</td><td style="padding:6px 0;font-weight:700;color:#1e6b35;">${esc(order.product)}</td></tr>
          ${qtyLabel ? `<tr><td style="padding:6px 0;color:#4a6651;">Quy cách:</td><td style="padding:6px 0;">${esc(qtyLabel)}</td></tr>` : ""}
          ${order.estimatedTotal ? `<tr><td style="padding:6px 0;color:#4a6651;">Tạm tính:</td><td style="padding:6px 0;font-weight:700;color:#b45309;font-size:16px;">${esc(order.estimatedTotal)}</td></tr>` : ""}
          <tr><td style="padding:6px 0;color:#4a6651;vertical-align:top;">Ghi chú:</td><td style="padding:6px 0;">${esc(order.note || "(Không có)")}</td></tr>
        </table>
        <div style="margin-top:18px;display:flex;gap:10px;flex-wrap:wrap;">
          <a href="tel:${esc(cleanPhone)}" style="display:inline-block;background:#2a8c47;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700;margin-right:8px;">📞 Gọi xác nhận</a>
          <a href="https://zalo.me/${esc(zaloPhone)}" style="display:inline-block;background:#0068ff;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700;margin-right:8px;">💬 Mở Zalo khách</a>
          <a href="${esc(sheetUrl)}" style="display:inline-block;background:#f0faf2;color:#144a24;border:1px solid #a4deb0;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:700;">📊 Mở Google Sheet</a>
        </div>
      </div>
    </div>
  `;

  MailApp.sendEmail({
    to: recipient,
    subject: subject,
    body: plainBody,
    htmlBody: htmlBody,
    name: "Website Rượu Cô Đào"
  });
}

function sendTelegramNotification(order) {
  if (!TELEGRAM_BOT_TOKEN || !TELEGRAM_CHAT_ID) return;

  const qtyLabel = order.packSummary || (order.quantity ? order.quantity + " lít" : "");
  const text = [
    "🛒 ĐƠN MỚI RƯỢU CÔ ĐÀO",
    "⏰ " + order.time,
    "👤 Khách: " + order.name,
    "📞 SĐT: " + order.phone,
    "📍 Địa chỉ: " + order.address,
    "🍶 Sản phẩm: " + order.product,
    qtyLabel ? "📦 Quy cách: " + qtyLabel : "",
    order.estimatedTotal ? "💰 Tạm tính: " + order.estimatedTotal : "",
    "📝 Ghi chú: " + (order.note || "(Không có)")
  ].filter(Boolean).join("\n");

  const url = "https://api.telegram.org/bot" + TELEGRAM_BOT_TOKEN + "/sendMessage";
  UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({
      chat_id: TELEGRAM_CHAT_ID,
      text: text
    }),
    muteHttpExceptions: true
  });
}

/**
 * Bấm Chạy hàm này 1 lần trong Apps Script để cấp quyền và kiểm tra nhận email báo đơn mẫu
 */
function testThongBaoDonHang() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sampleOrder = {
    time: Utilities.formatDate(new Date(), "Asia/Ho_Chi_Minh", "dd/MM/yyyy HH:mm:ss"),
    name: "Khách thử nghiệm",
    phone: "0901234567",
    address: "Xã Bảo Lâm 5, tỉnh Lâm Đồng",
    product: "Rượu 50 độ",
    packaging: "Chai 1 lít",
    quantity: "5",
    packSummary: "Chai 1 lít × 5 (5 lít)",
    estimatedTotal: "150.000 VND",
    note: "[Quy cách: Chai 1 lít × 5 (5 lít) | Tạm tính: 150.000 VND] Đơn thử nghiệm báo tự động"
  };

  sendEmailNotification(sampleOrder, ss ? ss.getUrl() : "https://docs.google.com/spreadsheets");
  sendTelegramNotification(sampleOrder);
  Logger.log("Đã gửi thử thông báo đơn hàng thành công!");
}
