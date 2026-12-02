document.addEventListener("DOMContentLoaded", () => {
    renderCommonUI();       // 1. Tự động vẽ Header, Footer, Nhạc, Zalo, Nút cuộn lên
    initNavActiveState();   // 2. Tự động đánh dấu menu đang xem
    initThemeToggle();      // 3. Kích hoạt Dark Mode
    initMusicPlayer();      // 4. Kích hoạt trình phát nhạc
    initLightbox();         // 5. Kích hoạt xem ảnh phóng to
    initHeaderHide();       // 6. Hiệu ứng ẩn header khi cuộn
    initScrollToTop();      // 7. Kích hoạt nút cuộn lên đầu trang
    initSeasonalEffects();  // 8. Hiệu ứng hoa anh đào / tuyết rơi thông minh
    initOrderForm();        // 9. Kích hoạt form đặt hàng & tính tiền tạm tính
    initScrollReveal();     // 10. Hiệu ứng cuộn trang hiện từng lớp nối tiếp
});

const PRODUCT_PRICES = {
    "Rượu 30 độ": 20000,
    "Rượu 40 độ": 25000,
    "Rượu 50 độ": 30000
};

function formatVND(amount) {
    return new Intl.NumberFormat("vi-VN").format(amount) + " VND";
}

// ==========================================
// 1. TỰ ĐỘNG CHÈN CÁC THÀNH PHẦN CHUNG
// ==========================================
function renderCommonUI() {
    if (!document.getElementById("header")) {
        const headerHTML = `
          <header class="site-header" id="header">
            <div class="container">
              <a href="index.html" class="brand">
                <span class="brand-top">Rượu</span>
                <span class="brand-strong">Cô Đào</span>
              </a>
              <nav class="nav" aria-label="Điều hướng chính">
                <a href="index.html">Trang chủ</a>
                <a href="gioi-thieu.html">Giới thiệu</a>
                <a href="san-pham.html">Sản phẩm</a>
                <a href="lien-he.html">Liên hệ</a>
                <a href="web-khac.html">Web khác</a>
                <button type="button" id="themeToggle" title="Bật/Tắt giao diện tối" aria-label="Bật/Tắt giao diện tối" aria-pressed="false">🌙</button>
              </nav>
            </div>
          </header>
        `;
        document.body.insertAdjacentHTML("afterbegin", headerHTML);
    }

    if (!document.querySelector(".site-footer")) {
        const currentYear = new Date().getFullYear();
        const footerHTML = `
          <footer class="site-footer">
            <div class="container">
              <p class="age-warning">⚠️ Thưởng thức có trách nhiệm. Sản phẩm không dành cho người dưới 18 tuổi và phụ nữ mang thai.</p>
              <p>&copy; ${currentYear} <a href="https://atp-201.github.io/ruou-co-dao/" class="footer-link">Rượu Cô Đào</a></p>
            </div>
          </footer>
        `;
        const mainArea = document.querySelector("main");
        if (mainArea) {
            mainArea.insertAdjacentHTML("afterend", footerHTML);
        } else {
            document.body.insertAdjacentHTML("beforeend", footerHTML);
        }
    }

    if (!document.getElementById("musicBtn")) {
        const floatingUI = `
          <div class="music-player">
            <button type="button" id="musicBtn" aria-label="Bật hoặc tắt nhạc nền">🔊 Nhạc</button>
          </div>
          <audio id="bgMusic" loop preload="none">
            <source src="mp3/TinhVeSlowed.mp3" type="audio/mpeg">
          </audio>

          <button type="button" id="scrollTopBtn" class="scroll-top-btn" title="Lên đầu trang" aria-label="Lên đầu trang">⬆️</button>

          <div class="floating-cta">
            <a href="https://zalo.me/0395193922" target="_blank" rel="noopener noreferrer" class="cta-item zalo-color" aria-label="Nhắn tin Zalo Rượu Cô Đào">
              💬 <span>Nhắn Zalo</span>
            </a>
          </div>
        `;
        document.body.insertAdjacentHTML("beforeend", floatingUI);
    }
}

// ==========================================
// 2. TỰ ĐỘNG ĐÁNH DẤU MENU THEO TRANG
// ==========================================
function initNavActiveState() {
    let currentFile = window.location.pathname.split("/").pop();
    if (!currentFile || currentFile === "") currentFile = "index.html";

    document.querySelectorAll(".nav a").forEach(link => {
        if (link.getAttribute("href") === currentFile) {
            link.classList.add("active");
            link.setAttribute("aria-current", "page");
        } else {
            link.classList.remove("active");
            link.removeAttribute("aria-current");
        }
    });
}

// ==========================================
// 3. DARK MODE (CHẾ ĐỘ TỐI)
// ==========================================
function initThemeToggle() {
    const toggleBtn = document.getElementById("themeToggle");
    if (!toggleBtn) return;

    const applyTheme = (isDark) => {
        document.documentElement.classList.toggle("dark-mode", isDark);
        document.body.classList.toggle("dark-mode", isDark);
        toggleBtn.textContent = isDark ? "☀️" : "🌙";
        toggleBtn.setAttribute("aria-pressed", String(isDark));
        toggleBtn.title = isDark ? "Chuyển sang giao diện sáng" : "Chuyển sang giao diện tối";
    };

    const initialDark = localStorage.getItem("dark-theme") === "enabled";
    applyTheme(initialDark);

    toggleBtn.addEventListener("click", () => {
        const nextDark = !document.documentElement.classList.contains("dark-mode");
        applyTheme(nextDark);
        localStorage.setItem("dark-theme", nextDark ? "enabled" : "disabled");
    });
}

// ==========================================
// 4. TRÌNH PHÁT NHẠC XUYÊN SUỐT
// ==========================================
function initMusicPlayer() {
    const music = document.getElementById("bgMusic");
    const btn = document.getElementById("musicBtn");
    if (!music || !btn) return;

    const savedTime = parseFloat(sessionStorage.getItem("musicTime")) || 0;
    const isPlaying = localStorage.getItem("music") === "on";

    const restorePosition = () => {
        if (savedTime > 0 && Number.isFinite(music.duration) && savedTime < music.duration) {
            music.currentTime = savedTime;
        }
    };

    if (music.readyState >= 1) {
        restorePosition();
    } else {
        music.addEventListener("loadedmetadata", restorePosition, { once: true });
    }

    if (isPlaying) {
        music.play().catch(() => {});
        btn.textContent = "🔇 Tắt nhạc";
    } else {
        btn.textContent = "🔊 Nhạc";
    }

    btn.addEventListener("click", () => {
        if (music.paused) {
            music.play().catch(() => {});
            btn.textContent = "🔇 Tắt nhạc";
            localStorage.setItem("music", "on");
        } else {
            music.pause();
            btn.textContent = "🔊 Nhạc";
            localStorage.setItem("music", "off");
        }
    });

    let lastSavedAt = 0;
    music.addEventListener("timeupdate", () => {
        const now = Date.now();
        if (!music.paused && now - lastSavedAt >= 1000) {
            sessionStorage.setItem("musicTime", String(music.currentTime));
            lastSavedAt = now;
        }
    });

    window.addEventListener("pagehide", () => {
        if (!music.paused) {
            sessionStorage.setItem("musicTime", String(music.currentTime));
        }
    });

    document.addEventListener("click", function autoPlayOnce() {
        if (localStorage.getItem("music") === "on" && music.paused) {
            music.play().catch(() => {});
        }
        document.removeEventListener("click", autoPlayOnce);
    });
}

// ==========================================
// 5. HIỆU ỨNG PHÓNG TO ẢNH (LIGHTBOX)
// ==========================================
function initLightbox() {
    const images = document.querySelectorAll(".product-img img, .product-card img, .hero-image img");
    if (images.length === 0) return;

    const lightboxHTML = `
      <div id="lightbox" class="lightbox" role="dialog" aria-modal="true" aria-label="Xem ảnh phóng to">
        <button type="button" class="lightbox-close" aria-label="Đóng ảnh">&times;</button>
        <img class="lightbox-content" id="lightbox-img" src="" alt="Ảnh phóng to">
        <p class="lightbox-caption" id="lightbox-caption"></p>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", lightboxHTML);

    const lightbox = document.getElementById("lightbox");
    const lightboxImg = document.getElementById("lightbox-img");
    const lightboxCaption = document.getElementById("lightbox-caption");
    const closeBtn = lightbox.querySelector(".lightbox-close");

    const closeLightbox = () => {
        lightbox.classList.remove("open");
    };

    images.forEach(img => {
        img.style.cursor = "zoom-in";
        img.addEventListener("click", () => {
            lightboxImg.src = img.currentSrc || img.src;
            lightboxImg.alt = img.alt || "Ảnh sản phẩm";
            lightboxCaption.textContent = img.alt || "";
            lightbox.classList.add("open");
            closeBtn.focus();
        });
    });

    closeBtn.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox.classList.contains("open")) {
            closeLightbox();
        }
    });
}

// ==========================================
// 6. ẨN HEADER KHI CUỘN TRANG XUỐNG
// ==========================================
function initHeaderHide() {
    let lastScroll = 0;
    const header = document.getElementById("header");
    if (!header) return;

    window.addEventListener("scroll", () => {
        const currentScroll = window.scrollY;
        if (currentScroll <= 0) {
            header.classList.remove("hide");
        } else if (currentScroll > lastScroll && currentScroll > 80) {
            header.classList.add("hide");
        } else {
            header.classList.remove("hide");
        }
        lastScroll = currentScroll;
    }, { passive: true });
}

// ==========================================
// 7. NÚT CUỘN LÊN ĐẦU TRANG (SCROLL TO TOP)
// ==========================================
function initScrollToTop() {
    const scrollTopBtn = document.getElementById("scrollTopBtn");
    if (!scrollTopBtn) return;

    const toggleVisibility = () => {
        if (window.scrollY > 300) {
            scrollTopBtn.classList.add("show");
        } else {
            scrollTopBtn.classList.remove("show");
        }
    };

    toggleVisibility();
    window.addEventListener("scroll", toggleVisibility, { passive: true });

    scrollTopBtn.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
}

// ==========================================
// 8. TRANG TRÍ GIÁNG SINH & CÁC NGÀY LỄ LỚN VN
//    (Tự bật đúng dịp lễ, hết lễ tự tắt hoàn toàn)
// ==========================================
const LUNAR_HOLIDAY_DATES = {
    // Mùng 1 Tết Nguyên Đán (YYYY-MM-DD)
    tet: {
        2026: "2026-02-17",
        2027: "2027-02-06",
        2028: "2028-01-26",
        2029: "2029-02-13",
        2030: "2030-02-03",
        2031: "2031-01-23",
        2032: "2032-02-11"
    },
    // Giỗ Tổ Hùng Vương – 10/3 Âm lịch
    gioTo: {
        2026: "2026-04-26",
        2027: "2027-04-16",
        2028: "2028-04-04",
        2029: "2029-04-23",
        2030: "2030-04-12",
        2031: "2031-05-01",
        2032: "2032-04-20"
    },
    // Tết Trung Thu – 15/8 Âm lịch
    trungThu: {
        2026: "2026-09-25",
        2027: "2027-09-15",
        2028: "2028-10-03",
        2029: "2029-09-22",
        2030: "2030-09-12",
        2031: "2031-10-01",
        2032: "2032-09-19"
    }
};

function getHolidayDefinitions(year) {
    return {
        "noel": {
            id: "noel",
            bodyClass: "holiday-noel",
            badgeText: "🎄 Giáng Sinh An Lành • Gia Truyền",
            decor: "noel",
            particles: "snow"
        },
        "new-year": {
            id: "new-year",
            bodyClass: "holiday-new-year",
            badgeText: `🎆 Chúc Mừng Năm Mới ${year}`,
            decor: "none",
            particles: "sparkle"
        },
        "tet": {
            id: "tet",
            bodyClass: "",
            badgeText: "",
            decor: "none",
            particles: "petal"
        },
        "8-3": {
            id: "8-3",
            bodyClass: "holiday-women",
            badgeText: "💐 Chúc Mừng Ngày Quốc Tế Phụ Nữ 8/3",
            decor: "none",
            particles: "rose"
        },
        "gio-to": {
            id: "gio-to",
            bodyClass: "holiday-gio-to",
            badgeText: "🇻🇳 Giỗ Tổ Hùng Vương 10/3 Âm Lịch",
            decor: "none",
            particles: "gold"
        },
        "30-4": {
            id: "30-4",
            bodyClass: "holiday-national",
            badgeText: "🇻🇳 Chào Mừng Ngày 30/4 – 1/5",
            decor: "none",
            particles: "star"
        },
        "quoc-khanh": {
            id: "quoc-khanh",
            bodyClass: "holiday-national",
            badgeText: "🇻🇳 Chào Mừng Quốc Khánh 2/9",
            decor: "none",
            particles: "star"
        },
        "trung-thu": {
            id: "trung-thu",
            bodyClass: "holiday-trung-thu",
            badgeText: "🌕 Tết Trung Thu • Đêm Trăng Đoàn Viên",
            decor: "midautumn-garland",
            particles: "moonstar"
        },
        "20-10": {
            id: "20-10",
            bodyClass: "holiday-women",
            badgeText: "💐 Chúc Mừng Ngày Phụ Nữ Việt Nam 20/10",
            decor: "none",
            particles: "rose"
        }
    };
}

function getActiveHoliday(now = new Date()) {
    const year = now.getFullYear();
    const defs = getHolidayDefinitions(year);

    // Hỗ trợ xem thử nhanh bằng URL ?holiday=noel | tet | trung-thu | quoc-khanh | 30-4 | gio-to | 8-3 | 20-10 | new-year | none
    const preview = new URLSearchParams(window.location.search).get("holiday");
    if (preview) {
        if (preview === "none") return null;
        if (defs[preview]) return defs[preview];
    }

    const today = new Date(year, now.getMonth(), now.getDate());
    const m = now.getMonth() + 1;
    const d = now.getDate();

    const inLunarWindow = (map, daysBefore, daysAfter) => {
        const iso = map[year];
        if (!iso) return false;
        const [y, mo, da] = iso.split("-").map(Number);
        const target = new Date(y, mo - 1, da);
        const diffDays = Math.round((today - target) / 86400000);
        return diffDays >= -daysBefore && diffDays <= daysAfter;
    };

    // 1. Tết Nguyên Đán: từ 23 tháng Chạp (-7 ngày) đến hết Mùng 10 (+9 ngày)
    if (inLunarWindow(LUNAR_HOLIDAY_DATES.tet, 7, 9)) return defs["tet"];

    // 2. Giáng Sinh: 01/12 – 26/12 (hết 26/12 tự tắt)
    if (m === 12 && d >= 1 && d <= 26) return defs["noel"];

    // 3. Tết Dương Lịch: 30/12 – 03/01
    if ((m === 12 && d >= 30) || (m === 1 && d <= 3)) {
        const displayYear = m === 12 ? year + 1 : year;
        return getHolidayDefinitions(displayYear)["new-year"];
    }

    // 4. Quốc tế Phụ nữ: 06/03 – 09/03
    if (m === 3 && d >= 6 && d <= 9) return defs["8-3"];

    // 5. Giỗ Tổ Hùng Vương (10/3 ÂL): 2 ngày trước đến hết ngày lễ
    if (inLunarWindow(LUNAR_HOLIDAY_DATES.gioTo, 2, 0)) return defs["gio-to"];

    // 6. Giải phóng miền Nam & Quốc tế Lao động: 27/04 – 02/05
    if ((m === 4 && d >= 27) || (m === 5 && d <= 2)) return defs["30-4"];

    // 7. Quốc Khánh: 30/08 – 03/09
    if ((m === 8 && d >= 30) || (m === 9 && d <= 3)) return defs["quoc-khanh"];

    // 8. Tết Trung Thu (15/8 ÂL): 7 ngày trước Rằm đến hết ngày 16/8 ÂL
    if (inLunarWindow(LUNAR_HOLIDAY_DATES.trungThu, 7, 1)) return defs["trung-thu"];

    // 9. Phụ nữ Việt Nam: 18/10 – 21/10
    if (m === 10 && d >= 18 && d <= 21) return defs["20-10"];

    // Hết lễ: tự tắt hoàn toàn
    return null;
}

function renderHolidayDecorations(holiday) {
    if (!holiday.bodyClass && !holiday.badgeText) return;

    const mainEl = document.querySelector("main") || document.body;
    if (holiday.bodyClass) {
        document.body.classList.add("has-holiday", holiday.bodyClass);
        // Ánh sáng bokeh ấm dịu tỏa nhẹ phần đầu trang
        mainEl.insertAdjacentHTML("afterbegin", `<div class="holiday-bokeh-bar" aria-hidden="true"></div>`);
    }

    // Tích hợp lời chúc tinh tế ngay trong .hero-badge
    const heroBadge = document.querySelector(".hero-badge");
    if (heroBadge && holiday.badgeText) {
        heroBadge.textContent = holiday.badgeText;
    }
}

function initTetPetals(isMobile) {
    const maxParticles = isMobile ? 10 : 22;
    const petalContainer = document.createElement("div");
    petalContainer.id = "petals-container";
    petalContainer.setAttribute("aria-hidden", "true");
    petalContainer.style.cssText = "position:fixed; inset:0; pointer-events:none; z-index:999; overflow:hidden;";
    document.body.appendChild(petalContainer);

    const cfg = {
        interval: isMobile ? 950 : 420,
        minDuration: isMobile ? 10 : 6,
        maxDuration: isMobile ? 16 : 10,
        initialCount: isMobile ? 4 : 8
    };

    const createPetal = () => {
        if (document.hidden || petalContainer.childElementCount >= maxParticles) return;
        const petal = document.createElement("div");
        petal.className = "petal";
        const size = Math.random() * 4 + 6;
        const duration = Math.random() * (cfg.maxDuration - cfg.minDuration) + cfg.minDuration;

        petal.style.left = Math.random() * 100 + "vw";
        petal.style.width = size + "px";
        petal.style.height = size * 1.3 + "px";
        petal.style.animationDuration = duration + "s";
        petal.style.opacity = String(Math.random() * 0.3 + 0.35);

        petalContainer.appendChild(petal);
        setTimeout(() => petal.remove(), (duration + 0.5) * 1000);
    };

    setInterval(createPetal, cfg.interval);
    for (let i = 0; i < cfg.initialCount; i++) setTimeout(createPetal, i * 400);
}

function initSeasonalEffects() {
    const holiday = getActiveHoliday();
    if (!holiday) return;

    renderHolidayDecorations(holiday);

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const isMobile = window.innerWidth <= 600;
    if (holiday.particles === "petal") {
        initTetPetals(isMobile);
        return;
    }
    initHolidayCanvas(holiday.particles, isMobile);
}

function initHolidayCanvas(mode, isMobile) {
    const canvas = document.createElement("canvas");
    canvas.id = mode === "snow" ? "snow-canvas" : "holiday-canvas";
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.cssText = "position:fixed; inset:0; width:100%; height:100%; pointer-events:none; z-index:999;";
    document.body.appendChild(canvas);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const makeOffscreen = (drawFn) => {
        const size = 64;
        const off = document.createElement("canvas");
        off.width = size;
        off.height = size;
        const c = off.getContext("2d");
        drawFn(c, size / 2, size / 2);
        return off;
    };

    // Tinh thể tuyết 6 cánh (Giáng Sinh)
    const createSnowSprite = (variant, isDark) => makeOffscreen((c, cx, cy) => {
        if (variant === 2) {
            const grad = c.createRadialGradient(cx, cy, 1, cx, cy, 20);
            if (isDark) {
                grad.addColorStop(0, "rgba(255, 255, 255, 0.95)");
                grad.addColorStop(0.5, "rgba(205, 236, 255, 0.45)");
                grad.addColorStop(1, "rgba(205, 236, 255, 0)");
            } else {
                grad.addColorStop(0, "rgba(130, 190, 230, 0.85)");
                grad.addColorStop(0.55, "rgba(165, 212, 242, 0.35)");
                grad.addColorStop(1, "rgba(165, 212, 242, 0)");
            }
            c.fillStyle = grad;
            c.beginPath();
            c.arc(cx, cy, 20, 0, Math.PI * 2);
            c.fill();
            return;
        }

        c.translate(cx, cy);
        c.lineCap = "round";
        c.lineJoin = "round";
        c.strokeStyle = isDark ? "#eef7ff" : "#5ea5d4";
        c.shadowColor = isDark ? "rgba(180, 228, 255, 0.55)" : "rgba(55, 118, 165, 0.22)";
        c.shadowBlur = isDark ? 6 : 3;

        const armLen = variant === 0 ? 23 : 24;
        c.lineWidth = variant === 0 ? 2.1 : 1.7;

        for (let i = 0; i < 6; i++) {
            c.save();
            c.rotate((i * Math.PI) / 3);
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(0, -armLen);
            c.stroke();

            if (variant === 0) {
                [{ y: -9, len: 6.5, angle: 0.72 }, { y: -16, len: 5.2, angle: 0.68 }].forEach(b => {
                    c.beginPath();
                    c.moveTo(0, b.y);
                    c.lineTo(-Math.sin(b.angle) * b.len, b.y - Math.cos(b.angle) * b.len);
                    c.moveTo(0, b.y);
                    c.lineTo(Math.sin(b.angle) * b.len, b.y - Math.cos(b.angle) * b.len);
                    c.stroke();
                });
            } else {
                c.beginPath();
                c.moveTo(0, -14); c.lineTo(-5.5, -19.5);
                c.moveTo(0, -14); c.lineTo(5.5, -19.5);
                c.stroke();
                c.beginPath();
                c.moveTo(0, -7); c.lineTo(-3.2, -10.2); c.lineTo(0, -13.4); c.lineTo(3.2, -10.2);
                c.closePath();
                c.stroke();
            }
            c.restore();
        }
        c.fillStyle = isDark ? "#ffffff" : "#d8effc";
        c.beginPath();
        c.arc(0, 0, 2.8, 0, Math.PI * 2);
        c.fill();
    });

    // Hoa đào hồng & Hoa mai vàng 5 cánh (Tết Nguyên Đán)
    const createFlowerSprite = (fill, centerColor) => makeOffscreen((c, cx, cy) => {
        c.translate(cx, cy);
        c.shadowColor = "rgba(0,0,0,0.12)";
        c.shadowBlur = 3;
        for (let i = 0; i < 5; i++) {
            c.save();
            c.rotate((i * Math.PI * 2) / 5);
            c.fillStyle = fill;
            c.beginPath();
            c.ellipse(0, -11, 6.5, 10, 0, 0, Math.PI * 2);
            c.fill();
            c.restore();
        }
        c.fillStyle = centerColor;
        c.beginPath();
        c.arc(0, 0, 4.2, 0, Math.PI * 2);
        c.fill();
    });

    // Cánh hoa rơi nhẹ (Tết & 8/3 & 20/10)
    const createPetalSprite = (color1, color2) => makeOffscreen((c, cx, cy) => {
        c.translate(cx, cy);
        const grad = c.createRadialGradient(-3, -4, 2, 0, 0, 18);
        grad.addColorStop(0, color1);
        grad.addColorStop(1, color2);
        c.fillStyle = grad;
        c.beginPath();
        c.moveTo(0, -16);
        c.bezierCurveTo(13, -8, 12, 11, 0, 16);
        c.bezierCurveTo(-12, 11, -13, -8, 0, -16);
        c.fill();
    });

    // Ngôi sao 5 cánh & ánh kim (30/4, 2/9, Trung Thu, Năm Mới, Giỗ Tổ)
    const createStarSprite = (fill, glow, points = 5, innerRatio = 0.45) => makeOffscreen((c, cx, cy) => {
        c.translate(cx, cy);
        c.fillStyle = fill;
        c.shadowColor = glow;
        c.shadowBlur = 6;
        const outer = 18;
        const inner = outer * innerRatio;
        c.beginPath();
        for (let i = 0; i < points * 2; i++) {
            const r = i % 2 === 0 ? outer : inner;
            const a = (i * Math.PI) / points - Math.PI / 2;
            const x = Math.cos(a) * r;
            const y = Math.sin(a) * r;
            if (i === 0) c.moveTo(x, y);
            else c.lineTo(x, y);
        }
        c.closePath();
        c.fill();
    });

    let sprites = [];
    const buildSprites = () => {
        const isDark = document.documentElement.classList.contains("dark-mode");
        if (mode === "snow") {
            sprites = [
                createSnowSprite(0, isDark),
                createSnowSprite(1, isDark),
                createSnowSprite(2, isDark)
            ];
        } else if (mode === "blossom") {
            sprites = [
                createFlowerSprite("#ff8cb4", "#ffd966"),
                createFlowerSprite("#f7c93b", "#d97706"),
                createPetalSprite("#ffc1d6", "#ff6b9d")
            ];
        } else if (mode === "rose") {
            sprites = [
                createPetalSprite("#ffc4d6", "#e85d8a"),
                createPetalSprite("#ffd8e4", "#f47ca3"),
                createFlowerSprite("#f78fb3", "#ffe599")
            ];
        } else if (mode === "star") {
            sprites = [
                createStarSprite("#facc15", "rgba(250, 204, 21, 0.55)", 5, 0.44),
                createStarSprite("#ef4444", "rgba(239, 68, 68, 0.4)", 5, 0.44),
                createStarSprite("#fde047", "rgba(253, 224, 71, 0.5)", 4, 0.35)
            ];
        } else if (mode === "moonstar") {
            sprites = [
                createStarSprite("#fcd34d", "rgba(252, 211, 77, 0.6)", 4, 0.32),
                createStarSprite("#fbbf24", "rgba(251, 191, 36, 0.5)", 5, 0.45),
                createStarSprite(isDark ? "#fef3c7" : "#f59e0b", "rgba(245, 158, 11, 0.4)", 4, 0.3)
            ];
        } else {
            // sparkle (Năm mới) & gold (Giỗ Tổ)
            sprites = [
                createStarSprite("#f5c242", "rgba(245, 194, 66, 0.55)", 4, 0.32),
                createStarSprite("#fbbf24", "rgba(251, 191, 36, 0.45)", 5, 0.45),
                createStarSprite(isDark ? "#fffbeb" : "#d97706", "rgba(217, 119, 6, 0.35)", 4, 0.35)
            ];
        }
    };
    buildSprites();

    const themeObserver = new MutationObserver(buildSprites);
    themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const count = mode === "snow"
        ? (isMobile ? 24 : 46)
        : (isMobile ? 16 : 30);
    const flakes = [];

    const createFlake = (randomY) => {
        const depth = 0.35 + Math.random() * 0.65;
        const isSoft = mode === "snow" && depth < 0.52;
        const variant = mode === "snow"
            ? (isSoft ? 2 : (Math.random() < 0.55 ? 0 : 1))
            : Math.floor(Math.random() * sprites.length);
        const size = isSoft
            ? (6 + depth * 10)
            : (11 + depth * 12);

        return {
            x: Math.random() * width,
            y: randomY ? Math.random() * height : -size - Math.random() * 60,
            depth,
            variant,
            size,
            vy: 22 + depth * 42,
            vxBase: (Math.random() - 0.5) * 14,
            swayAmp: 12 + depth * 22,
            swaySpeed: 0.7 + Math.random() * 1.1,
            phase: Math.random() * Math.PI * 2,
            rotation: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.9,
            opacity: isSoft ? (0.35 + depth * 0.45) : (0.5 + depth * 0.4)
        };
    };

    for (let i = 0; i < count; i++) {
        flakes.push(createFlake(true));
    }

    let targetWind = 0;
    let currentWind = 0;
    if (!isMobile) {
        window.addEventListener("mousemove", (e) => {
            const norm = (e.clientX / Math.max(width, 1)) - 0.5;
            targetWind = norm * 26;
        }, { passive: true });
    }

    let rafId = null;
    let lastTime = performance.now();

    const tick = (now) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        currentWind += (targetWind - currentWind) * Math.min(dt * 2, 1);
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < flakes.length; i++) {
            const f = flakes[i];
            f.phase += f.swaySpeed * dt;
            f.rotation += f.rotSpeed * dt;
            f.y += f.vy * dt;
            f.x += (f.vxBase + Math.sin(f.phase) * f.swayAmp + currentWind * f.depth) * dt;

            if (f.y > height + f.size) {
                flakes[i] = createFlake(false);
                continue;
            }
            if (f.x < -f.size) f.x = width + f.size;
            else if (f.x > width + f.size) f.x = -f.size;

            const sprite = sprites[f.variant];
            ctx.save();
            ctx.globalAlpha = f.opacity;
            ctx.translate(f.x, f.y);
            if (!(mode === "snow" && f.variant === 2)) ctx.rotate(f.rotation);
            ctx.drawImage(sprite, -f.size / 2, -f.size / 2, f.size, f.size);
            ctx.restore();
        }

        rafId = requestAnimationFrame(tick);
    };

    const start = () => {
        if (rafId !== null) return;
        lastTime = performance.now();
        rafId = requestAnimationFrame(tick);
    };

    const stop = () => {
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
    };

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) stop();
        else start();
    });

    window.addEventListener("resize", resize, { passive: true });
    start();
}

// ==========================================
// 9. BẢN ĐỒ & CUỘN NHANH ĐẾN FORM ĐẶT HÀNG
// ==========================================
window.openMap = function() {
    const lat = 11.735306;
    const lng = 107.645083;
    const mapUrl = `https://www.google.com/maps?q=${lat},${lng}`;
    const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);

    if (isMobile) {
        window.location.href = mapUrl;
    } else {
        window.open(mapUrl, "_blank", "noopener,noreferrer");
    }
};

window.openOrderForm = function(productValue) {
    const productSelect = document.getElementById("productSelect");
    const section = document.getElementById("order-form-section");

    if (productSelect && productValue) {
        productSelect.value = productValue;
        productSelect.dispatchEvent(new Event("change"));
    }
    if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
        const nameInput = section.querySelector('input[name="name"]');
        if (nameInput) setTimeout(() => nameInput.focus({ preventScroll: true }), 450);
    }
};

// ==========================================
// 11. FORM ĐẶT HÀNG THÔNG MINH & GOOGLE SHEETS
// ==========================================
function initOrderForm() {
    const form = document.getElementById("orderForm");
    if (!form) return;

    const productSelect = form.querySelector('select[name="product"]');
    const packagingInput = form.querySelector('input[name="packaging"]');
    const packBtns = form.querySelectorAll(".pack-btn");
    const quantityInput = form.querySelector('input[name="quantity"]');
    const quantityLabel = document.getElementById("quantityLabel");
    const qtyMinus = form.querySelector("#qtyMinus");
    const qtyPlus = form.querySelector("#qtyPlus");
    const summaryDetail = document.getElementById("orderSummaryDetail");
    const summaryTotal = document.getElementById("orderSummaryTotal");
    const statusBox = document.getElementById("orderStatus");
    const btnSubmit = document.getElementById("btnSubmit");
    const defaultBtnText = btnSubmit ? btnSubmit.textContent : "Gửi đơn đặt hàng";

    // Hỗ trợ chọn sẵn sản phẩm từ query string (?product=30 | 40 | 50)
    const params = new URLSearchParams(window.location.search);
    const presetCode = params.get("product");
    const presetMap = { "30": "Rượu 30 độ", "40": "Rượu 40 độ", "50": "Rượu 50 độ" };
    if (presetCode && presetMap[presetCode] && productSelect) {
        productSelect.value = presetMap[presetCode];
    }

    let selectedPack = { label: "Chai 1 lít", unit: "chai", liters: 1 };

    const showStatus = (type, message) => {
        if (!statusBox) return;
        statusBox.className = `form-status show ${type}`;
        statusBox.textContent = message;
    };

    const getQuantity = () => {
        if (!quantityInput) return 1;
        const parsed = parseInt(quantityInput.value, 10);
        return Number.isNaN(parsed) || parsed < 1 ? 1 : Math.min(parsed, 100);
    };

    const setPackaging = (btn) => {
        if (!btn) return;
        selectedPack = {
            label: btn.dataset.pack || "Chai 1 lít",
            unit: btn.dataset.unit || "chai",
            liters: Number(btn.dataset.liters) || 1
        };
        if (packagingInput) packagingInput.value = selectedPack.label;
        if (quantityLabel) quantityLabel.textContent = `Số lượng (${selectedPack.unit}) *`;
        packBtns.forEach(b => {
            const isActive = b === btn;
            b.classList.toggle("active", isActive);
            b.setAttribute("aria-pressed", String(isActive));
        });
        updateSummary();
    };

    const updateSummary = () => {
        if (!productSelect || !summaryTotal) return;
        const productName = productSelect.value;
        const unitPrice = PRODUCT_PRICES[productName] || 20000;
        const qty = getQuantity();
        const totalLiters = qty * selectedPack.liters;
        const total = unitPrice * totalLiters;

        if (summaryDetail) {
            summaryDetail.textContent = `${productName} – ${qty} ${selectedPack.unit} (${selectedPack.label} = ${totalLiters} lít)`;
        }
        summaryTotal.textContent = formatVND(total);
    };

    packBtns.forEach(btn => {
        btn.addEventListener("click", () => setPackaging(btn));
    });

    if (quantityInput) {
        quantityInput.addEventListener("input", updateSummary);
        quantityInput.addEventListener("blur", () => {
            quantityInput.value = String(getQuantity());
            updateSummary();
        });
    }

    if (qtyMinus && quantityInput) {
        qtyMinus.addEventListener("click", () => {
            quantityInput.value = String(Math.max(1, getQuantity() - 1));
            updateSummary();
        });
    }

    if (qtyPlus && quantityInput) {
        qtyPlus.addEventListener("click", () => {
            quantityInput.value = String(Math.min(100, getQuantity() + 1));
            updateSummary();
        });
    }

    if (productSelect) {
        productSelect.addEventListener("change", updateSummary);
    }

    updateSummary();

    form.addEventListener("submit", function(e) {
        e.preventDefault();

        const phoneInput = form.querySelector('input[name="phone"]');
        const rawPhone = phoneInput ? phoneInput.value.replace(/[\s.-]/g, "") : "";
        const vnPhoneRegex = /^(0|\+84)[35789][0-9]{8}$/;

        if (!vnPhoneRegex.test(rawPhone)) {
            showStatus("error", "⚠️ Số điện thoại chưa đúng định dạng. Vui lòng kiểm tra lại.");
            if (phoneInput) phoneInput.focus();
            return;
        }

        if (statusBox) {
            statusBox.className = "form-status";
            statusBox.textContent = "";
        }

        btnSubmit.textContent = "Đang gửi đơn hàng...";
        btnSubmit.disabled = true;

        const formData = new FormData(form);
        formData.set("phone", rawPhone);

        // Giữ tương thích hoàn toàn với Google Apps Script hiện tại:
        // gộp quy cách đóng gói, số lượng & tạm tính vào đầu trường note
        const qty = getQuantity();
        const totalLiters = qty * selectedPack.liters;
        const productName = productSelect ? productSelect.value : "";
        const unitPrice = PRODUCT_PRICES[productName] || 20000;
        const total = unitPrice * totalLiters;
        const userNote = (formData.get("note") || "").toString().trim();
        const orderMeta = `[Quy cách: ${selectedPack.label} × ${qty} (${totalLiters} lít) | Tạm tính: ${formatVND(total)}]`;
        formData.set("note", userNote ? `${orderMeta} ${userNote}` : orderMeta);
        formData.set("packaging", selectedPack.label);
        formData.set("quantity", String(totalLiters));

        const scriptURL = "https://script.google.com/macros/s/AKfycbxAQDk7PF5G2_mRwDnF0aCBN_mQ5LntTLZVyPa9iw2o6ykcYJashA_3CuF-QK-btjEfjQ/exec";

        fetch(scriptURL, { method: "POST", body: formData })
            .then(response => {
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                return response.text();
            })
            .then(result => {
                if (result.trim().toLowerCase() === "success") {
                    showStatus("success", `🎉 Đặt hàng thành công (${productName} – ${qty} ${selectedPack.unit} ${selectedPack.label}, tạm tính ${formatVND(total)})! Rượu Cô Đào sẽ liên hệ lại với bạn sớm nhất.`);
                    form.reset();
                    if (quantityInput) quantityInput.value = "1";
                    if (packBtns.length > 0) setPackaging(packBtns[0]);
                    else updateSummary();
                } else {
                    showStatus("error", "⚠️ Có lỗi xảy ra khi xử lý đơn hàng. Bạn vui lòng thử lại hoặc nhắn Zalo 0395 193 922.");
                }
            })
            .catch(error => {
                console.error("Lỗi gửi đơn hàng:", error);
                showStatus("error", "⚠️ Lỗi kết nối mạng, chưa gửi được đơn hàng. Vui lòng kiểm tra kết nối hoặc nhắn Zalo 0395 193 922.");
            })
            .finally(() => {
                btnSubmit.textContent = defaultBtnText;
                btnSubmit.disabled = false;
            });
    });
}

// ==========================================
// 12. CUỘN TRANG HIỆN TỪNG LỚP NỐI TIẾP
// ==========================================
function initScrollReveal() {
    if (
        (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) ||
        !("IntersectionObserver" in window)
    ) {
        return;
    }

    const revealGroups = [
        // Các lớp mở đầu Hero
        ".hero-text > *",
        ".hero-image",
        // Tiêu đề & mô tả từng phần
        ".section-header > *",
        "main > .section > .container > .sec-label, main > .section > .container > h1, main > .section > .container > .lead",
        // Nhóm thẻ nối tiếp
        ".grid > .card",
        ".grid > .product-card",
        ".product-list > .product-row",
        ".process-grid > .process-step",
        ".guide-grid > .guide-card",
        ".faq-list > .faq-item",
        ".web-list > .card",
        // Trang liên hệ, donate, form, CTA
        ".contact-section > .sec-label, .contact-section > h1, .contact-section > .contact-note, .contact-section > .contact-quick-info",
        ".qr-wrapper > .qr-item",
        ".map-box",
        ".btn-open-map",
        ".donate-box",
        ".order-card",
        ".cta-banner"
    ];

    const targets = [];
    const seen = new Set();

    revealGroups.forEach(selector => {
        const nodes = document.querySelectorAll(selector);
        const byParent = new Map();

        nodes.forEach(el => {
            if (seen.has(el)) return;
            seen.add(el);
            const parent = el.parentElement || document.body;
            if (!byParent.has(parent)) byParent.set(parent, []);
            byParent.get(parent).push(el);
        });

        byParent.forEach(siblings => {
            siblings.forEach((el, idx) => {
                const baseDelay = el.classList.contains("hero-image") ? 180 : idx * 110;
                const delay = Math.min(baseDelay, 440);
                el.style.setProperty("--reveal-delay", `${delay}ms`);
                el.dataset.revealDelay = String(delay);
                el.classList.add("reveal");
                targets.push(el);
            });
        });
    });

    if (targets.length === 0) return;

    const revealElement = (el) => {
        if (!el.classList.contains("reveal") || el.classList.contains("is-visible")) return;
        el.classList.add("is-visible");
        const delay = Number(el.dataset.revealDelay) || 0;
        setTimeout(() => {
            el.classList.remove("reveal", "is-visible");
            el.style.removeProperty("--reveal-delay");
            delete el.dataset.revealDelay;
        }, delay + 700);
    };

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                revealElement(entry.target);
                obs.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.08,
        rootMargin: "0px 0px -32px 0px"
    });

    requestAnimationFrame(() => {
        targets.forEach(el => observer.observe(el));
    });
}
