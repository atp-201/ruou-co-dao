document.addEventListener("DOMContentLoaded", () => {
    renderCommonUI();       // 1. Tự động vẽ Header, Footer, Nhạc, Zalo, Nút cuộn lên
    initNavActiveState();   // 2. Tự động đánh dấu menu đang xem
    initThemeToggle();      // 3. Kích hoạt Dark Mode
    initMusicPlayer();      // 4. Kích hoạt trình phát nhạc
    initLightbox();         // 5. Kích hoạt xem ảnh phóng to
    initHeaderHide();       // 6. Hiệu ứng ẩn header khi cuộn
    initScrollToTop();      // 7. Kích hoạt nút cuộn lên đầu trang
    initSeasonalEffects();  // 8. Hiệu ứng hoa anh đào / tuyết rơi thông minh
    initAgeGate();          // 9. Xác nhận đủ 18 tuổi lần truy cập đầu
    initOrderForm();        // 10. Kích hoạt form đặt hàng & tính tiền tạm tính
    initScrollReveal();     // 11. Hiệu ứng cuộn trang hiện từng lớp nối tiếp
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
// 8. HIỆU ỨNG HOA RƠI VÀ TUYẾT RƠI THÔNG MINH
// ==========================================
function initSeasonalEffects() {
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        return;
    }

    const month = new Date().getMonth() + 1;
    const isMobile = window.innerWidth <= 600;
    const maxParticles = isMobile ? 10 : 22;

    // Hoa anh đào dịp Tết (Tháng 1 & Tháng 2)
    if (month === 1 || month === 2) {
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
        return;
    }

    // Tuyết rơi mùa đông (Tháng 12)
    if (month === 12) {
        const snowContainer = document.createElement("div");
        snowContainer.id = "snow-container";
        snowContainer.setAttribute("aria-hidden", "true");
        snowContainer.style.cssText = "position:fixed; inset:0; pointer-events:none; z-index:999; overflow:hidden;";
        document.body.appendChild(snowContainer);

        const cfg = {
            interval: isMobile ? 950 : 380,
            minDuration: isMobile ? 12 : 6,
            maxDuration: isMobile ? 18 : 10,
            minSize: isMobile ? 3 : 4,
            maxSize: isMobile ? 6 : 8,
            initialCount: isMobile ? 5 : 10
        };

        const spawnSnow = () => {
            if (document.hidden || snowContainer.childElementCount >= maxParticles) return;
            const snow = document.createElement("div");
            snow.className = "snowflake";
            const size = Math.random() * (cfg.maxSize - cfg.minSize) + cfg.minSize;
            const duration = Math.random() * (cfg.maxDuration - cfg.minDuration) + cfg.minDuration;

            snow.style.width = size + "px";
            snow.style.height = size + "px";
            snow.style.left = Math.random() * 100 + "vw";
            snow.style.animationDuration = duration + "s";
            snow.style.opacity = String(Math.random() * 0.4 + 0.4);

            snowContainer.appendChild(snow);
            setTimeout(() => snow.remove(), (duration + 0.5) * 1000);
        };

        setInterval(spawnSnow, cfg.interval);
        for (let i = 0; i < cfg.initialCount; i++) setTimeout(spawnSnow, i * 350);
    }
}

// ==========================================
// 9. XÁC NHẬN ĐỦ 18 TUỔI
// ==========================================
function initAgeGate() {
    if (localStorage.getItem("age-verified-18") === "yes") return;

    const modalHTML = `
      <div class="age-modal-backdrop" id="ageModal" role="dialog" aria-modal="true" aria-labelledby="ageModalTitle">
        <div class="age-modal">
          <div class="age-modal-badge">18+</div>
          <h2 id="ageModalTitle">Xác nhận độ tuổi</h2>
          <p>Website <strong>Rượu Cô Đào</strong> giới thiệu sản phẩm đồ uống có cồn truyền thống. Vui lòng xác nhận bạn đã đủ <strong>18 tuổi</strong> trở lên để tiếp tục.</p>
          <div class="age-modal-actions">
            <button type="button" class="btn" id="ageConfirmBtn">Tôi đã đủ 18 tuổi</button>
            <button type="button" class="btn btn-outline" id="ageDenyBtn">Tôi chưa đủ 18 tuổi</button>
          </div>
          <p class="age-denied-note" id="ageDeniedNote" role="alert">
            Sản phẩm không dành cho người dưới 18 tuổi. Cảm ơn bạn đã tuân thủ quy định thưởng thức có trách nhiệm.
          </p>
        </div>
      </div>
    `;
    document.body.insertAdjacentHTML("beforeend", modalHTML);

    const modal = document.getElementById("ageModal");
    const confirmBtn = document.getElementById("ageConfirmBtn");
    const denyBtn = document.getElementById("ageDenyBtn");
    const deniedNote = document.getElementById("ageDeniedNote");

    confirmBtn.addEventListener("click", () => {
        localStorage.setItem("age-verified-18", "yes");
        modal.remove();
    });

    denyBtn.addEventListener("click", () => {
        deniedNote.classList.add("show");
    });
}

// ==========================================
// 10. BẢN ĐỒ & CUỘN NHANH ĐẾN FORM ĐẶT HÀNG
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
