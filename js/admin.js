
/* SOLUNA - YÖNETİM PANELİ */

const SolunaAdminUI = (function () {

    const MENU_ITEMS = [
        { group: "Genel" },
        { page: "index.html", icon: "bi-speedometer2", label: "Kontrol Paneli" },
        { page: "istatistikler.html", icon: "bi-bar-chart-line", label: "İstatistikler" },

        { group: "Katalog & İçerik" },
        { page: "urunler.html", icon: "bi-box-seam", label: "Ürün Yönetimi" },
        { page: "kategoriler.html", icon: "bi-tags", label: "Kategori Yönetimi" },
        { page: "slider.html", icon: "bi-images", label: "Slider Yönetimi" },
        { page: "birimler.html", icon: "bi-hospital", label: "Birim & Hizmetler" },
        { page: "duyurular.html", icon: "bi-megaphone", label: "Duyuru Yönetimi" },

        { group: "Operasyon" },
        { page: "randevular.html", icon: "bi-calendar2-week", label: "Randevu Yönetimi" },
        { page: "siparisler.html", icon: "bi-bag-check", label: "Sipariş Yönetimi" },
        { page: "musteriler.html", icon: "bi-people", label: "Müşteri Yönetimi" },
        { page: "sahiplendirme.html", icon: "bi-house-heart", label: "Sahiplendirme" },
        { page: "mesajlar.html", icon: "bi-envelope-open", label: "Şikâyet & Öneriler" },

        { group: "Sistem" },
        { page: "yoneticiler.html", icon: "bi-person-gear", label: "Yönetici Hesapları" },
        { page: "personel.html", icon: "bi-person-badge", label: "Personel Yönetimi" },
        { page: "sayfalar.html", icon: "bi-file-earmark-richtext", label: "Sayfa İçerikleri" },
        { page: "ayarlar.html", icon: "bi-gear", label: "Site Ayarları" }
    ];

    function getCurrentAdminPage() {
        return window.location.pathname.split("/").pop() || "index.html";
    }

    function initAdminShell(pageTitle) {

        const admin = SolunaAuth.guardAdminPage();

        if (!admin) return null;

        const settings = SolunaDB.getSettings();
        const esc = SolunaDB.escapeHtml;
        const currentPage = getCurrentAdminPage();

        const sidebarEl = document.getElementById("adminSidebarMount");

        if (sidebarEl) {

            const navHtml = MENU_ITEMS.map(item => {

                if (item.group) {
                    return `<div class="admin-nav-group-title">${esc(item.group)}</div>`;
                }

                const activeCls = currentPage === item.page ? "active" : "";

                return `
                    <a href="${item.page}" class="admin-nav-link ${activeCls}">
                        <i class="bi ${item.icon}"></i>
                        <span>${esc(item.label)}</span>
                    </a>
                `;

            }).join("");

            sidebarEl.innerHTML = `
                <aside class="admin-sidebar" id="adminSidebar">

                    <div class="admin-sidebar-brand">

                        <div>
                            <div class="fw-bold text-white fs-5 brand-font">
                                ${esc(settings.companyName || "Soluna")}
                            </div>

                            <small class="text-white-50">
                                Yönetim Paneli
                            </small>
                        </div>

                        <button type="button"
                                class="btn btn-sm btn-outline-light d-lg-none"
                                id="adminSidebarCloseBtn"
                                aria-label="Menüyü Kapat">
                            <i class="bi bi-x-lg"></i>
                        </button>

                    </div>

                    <nav class="admin-nav-scroll" aria-label="Yönetim Menüsü">
                        ${navHtml}
                    </nav>

                    <div class="p-3 border-top border-secondary-subtle">

                        <a href="../index.html"
                           class="btn btn-outline-light btn-sm w-100 mb-2">

                            <i class="bi bi-globe me-1"></i>
                            Siteyi Görüntüle

                        </a>

                        <button type="button"
                                class="btn btn-danger btn-sm w-100"
                                onclick="SolunaAuth.logoutAdmin()">

                            <i class="bi bi-box-arrow-right me-1"></i>
                            Çıkış Yap

                        </button>

                    </div>

                </aside>

                <div class="admin-sidebar-backdrop"
                     id="adminSidebarBackdrop"></div>
            `;
        }

        const topbarEl = document.getElementById("adminTopbarMount");

        if (topbarEl) {

            topbarEl.innerHTML = `
                <header class="admin-topbar">

                    <div class="d-flex align-items-center gap-3">

                        <button type="button"
                                class="btn btn-outline-secondary btn-sm"
                                id="adminSidebarToggleBtn"
                                aria-label="Menüyü Aç veya Kapat">

                            <i class="bi bi-list fs-5"></i>

                        </button>

                        <div>
                            <h1 class="h5 mb-0 fw-bold">
                                ${esc(pageTitle || "Yönetim Paneli")}
                            </h1>

                            <small class="text-muted d-none d-sm-block">
                                ${esc(settings.companyName || "Soluna")}
                                İçerik ve İşletme Yönetimi
                            </small>
                        </div>

                    </div>

                    <div class="d-flex align-items-center gap-3">

                        <div class="text-end d-none d-sm-block">

                            <div class="small fw-bold text-dark">
                                ${esc(admin.displayName)}
                            </div>

                            <div class="text-muted" style="font-size: 11.5px;">
                                ${esc(admin.title || "Yönetici")}
                            </div>

                        </div>

                        <span class="badge bg-success-subtle text-success border px-2 py-2">

                            <i class="bi bi-shield-check me-1"></i>
                            Yönetici

                        </span>

                        <button type="button"
                                class="btn btn-outline-danger btn-sm"
                                onclick="SolunaAuth.logoutAdmin()"
                                title="Çıkış Yap">

                            <i class="bi bi-box-arrow-right"></i>

                        </button>

                    </div>

                </header>
            `;
        }

        const footerEl = document.getElementById("adminFooterMount");

        if (footerEl) {

            footerEl.innerHTML = `
                <footer class="admin-footer text-center">

                    <div>Tasarım ve Geliştirme: ${esc(settings.designerName || "Gülayym Soltanova")}</div>
                    <div>${esc(settings.designerUniversity || "Kocaeli Üniversitesi")} | ${esc(settings.designerDepartment || "Bilişim Sistemleri Mühendisliği")}</div>
                    <div>Bu web sitesi Web Tasarımı dersi kapsamında hazırlanmış bir öğrenci projesidir.</div>
                    <div class="mt-1">
                        Hazır şablon:
                        <a href="https://uicookies.com/demo/#pawprint" target="_blank" rel="noopener">uiCookies Pawprint</a>
                    </div>

                </footer>
            `;
        }

        const sidebar = document.getElementById("adminSidebar");
        const backdrop = document.getElementById("adminSidebarBackdrop");
        const toggleBtn = document.getElementById("adminSidebarToggleBtn");
        const closeBtn = document.getElementById("adminSidebarCloseBtn");

        function toggleSidebar() {

            if (!sidebar) return;

            if (window.innerWidth < 992) {

                sidebar.classList.toggle("mobile-open");

                if (backdrop) {
                    backdrop.classList.toggle("show");
                }

            } else {

                sidebar.classList.toggle("collapsed");

            }
        }

        if (toggleBtn) {
            toggleBtn.addEventListener("click", toggleSidebar);
        }

        if (closeBtn) {
            closeBtn.addEventListener("click", toggleSidebar);
        }

        if (backdrop) {
            backdrop.addEventListener("click", toggleSidebar);
        }

        ensureAdminOverlays();

        return admin;
    }

    function ensureAdminOverlays() {

        if (!document.getElementById("solunaToastContainer")) {

            const toastWrap = document.createElement("div");

            toastWrap.id = "solunaToastContainer";
            toastWrap.className = "soluna-toast-container";

            document.body.appendChild(toastWrap);
        }

        if (!document.getElementById("adminConfirmModal")) {

            const m = document.createElement("div");

            m.innerHTML = `
                <div class="modal fade"
                     id="adminConfirmModal"
                     tabindex="-1"
                     aria-hidden="true">

                    <div class="modal-dialog modal-dialog-centered modal-sm">

                        <div class="modal-content border-0 shadow">

                            <div class="modal-header bg-light">

                                <h6 class="modal-title fw-bold mb-0">
                                    Silme Onayı
                                </h6>

                                <button type="button"
                                        class="btn-close"
                                        data-bs-dismiss="modal"
                                        aria-label="Kapat">
                                </button>

                            </div>

                            <div class="modal-body small text-secondary"
                                 id="adminConfirmText">

                                Bu kaydı silmek istediğinizden emin misiniz?

                            </div>

                            <div class="modal-footer bg-light">

                                <button type="button"
                                        class="btn btn-sm btn-outline-secondary"
                                        data-bs-dismiss="modal">
                                    Vazgeç
                                </button>

                                <button type="button"
                                        class="btn btn-sm btn-danger"
                                        id="adminConfirmOkBtn">
                                    Evet, Sil
                                </button>

                            </div>

                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(m);
        }
    }

    function showToast(message, type) {

        ensureAdminOverlays();

        const container = document.getElementById("solunaToastContainer");
        const toast = document.createElement("div");

        const iconClass = type === "error"
            ? "bi-exclamation-circle-fill text-danger"
            : type === "warning"
                ? "bi-exclamation-triangle-fill text-warning"
                : "bi-check-circle-fill text-success";

        toast.className = `soluna-toast ${
            type === "error"
                ? "toast-error"
                : type === "warning"
                    ? "toast-warning"
                    : ""
        }`;

        toast.innerHTML = `
            <i class="bi ${iconClass} fs-5"></i>
            <div>${SolunaDB.escapeHtml(message)}</div>
        `;

        container.appendChild(toast);

        setTimeout(() => toast.remove(), 3500);
    }

    function confirmDelete(message, onConfirm) {

        ensureAdminOverlays();

        const modalEl = document.getElementById("adminConfirmModal");

        document.getElementById("adminConfirmText").textContent = message;

        const okBtn = document.getElementById("adminConfirmOkBtn");
        const cloned = okBtn.cloneNode(true);

        okBtn.parentNode.replaceChild(cloned, okBtn);

        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

        cloned.addEventListener("click", () => {

            modal.hide();

            if (typeof onConfirm === "function") {
                onConfirm();
            }

        });

        modal.show();
    }

    return {
        initAdminShell,
        showToast,
        confirmDelete
    };

})();
