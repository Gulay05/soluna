
/* ==========================================================
   SOLUNA - ORTAK MÜŞTERİ ARAYÜZÜ BİLEŞENLERİ
   Ortak Header, Footer, Bildirimler, Onay Modalı ve Duyuru Modalı
   ========================================================== */

const SolunaUI = (function () {

    const PAW_SVG = `<svg class="paw-svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="7" cy="6.5" r="2.1"/>
        <circle cx="12" cy="4.8" r="2.1"/>
        <circle cx="17" cy="6.5" r="2.1"/>
        <circle cx="4.5" cy="11.2" r="1.9"/>
        <circle cx="19.5" cy="11.2" r="1.9"/>
        <path d="M12 10.2c-3.1 0-5.8 2.4-5.8 5.2 0 1.9 1.4 3.4 3.3 3.4 1 0 1.7-.4 2.5-.4s1.5.4 2.5.4c1.9 0 3.3-1.5 3.3-3.4 0-2.8-2.7-5.2-5.8-5.2z"/>
    </svg>`;

    function getCurrentPageName() {
        const path = window.location.pathname.split("/").pop();
        return path || "index.html";
    }

    function isActive(pages) {
        return pages.includes(getCurrentPageName()) ? "active" : "";
    }

    // ORTAK ÜST MENÜ

    function renderHeader() {

        const mount = document.getElementById("solunaHeaderMount");
        if (!mount) return;

        const settings = SolunaDB.getSettings();
        const customer = SolunaAuth.getCustomerSession();
        const admin = SolunaAuth.getAdminSession();
        const cartCount = getCustomerCartCount();
        const esc = SolunaDB.escapeHtml;

        let accountHtml = "";

        if (admin) {

            accountHtml = `
                <li class="nav-item ms-lg-1">
                    <a class="nav-link nav-customer-link" href="admin/index.html">
                        <i class="bi bi-speedometer2"></i>
                        <span>Yönetim Panelim</span>
                    </a>
                </li>
            `;

        } else if (customer) {

            accountHtml = `
                <li class="nav-item dropdown ms-lg-1">
                    <a class="nav-link nav-customer-link dropdown-toggle"
                       href="profil.html"
                       id="accountDropdownBtn"
                       role="button"
                       data-bs-toggle="dropdown"
                       aria-expanded="false">

                        <i class="bi bi-person-check-fill"></i>
                        <span>${esc(customer.firstName)} ${esc(customer.lastName)}</span>

                    </a>

                    <ul class="dropdown-menu dropdown-menu-end"
                        aria-labelledby="accountDropdownBtn">

                        <li>
                            <h6 class="dropdown-header">Hesabım</h6>
                        </li>

                        <li>
                            <a class="dropdown-item" href="profil.html">
                                <i class="bi bi-person-vcard"></i>
                                Profilim & Adreslerim
                            </a>
                        </li>

                        <li>
                            <a class="dropdown-item" href="siparislerim.html">
                                <i class="bi bi-bag-check"></i>
                                Siparişlerim
                            </a>
                        </li>

                        <li>
                            <a class="dropdown-item" href="randevularim.html">
                                <i class="bi bi-calendar2-check"></i>
                                Randevularım
                            </a>
                        </li>

                        <li>
                            <a class="dropdown-item" href="favoriler.html">
                                <i class="bi bi-heart"></i>
                                Favorilerim
                            </a>
                        </li>

                        <li>
                            <hr class="dropdown-divider my-1">
                        </li>

                        <li>
                            <button type="button"
                                    class="dropdown-item text-danger"
                                    onclick="SolunaAuth.logoutCustomer()">
                                <i class="bi bi-box-arrow-right"></i>
                                Çıkış Yap
                            </button>
                        </li>

                    </ul>
                </li>
            `;

        } else {

            accountHtml = `
                <li class="nav-item dropdown ms-lg-1">

                    <a class="nav-link nav-customer-link dropdown-toggle"
                       href="login.html"
                       id="guestAccountBtn"
                       role="button"
                       data-bs-toggle="dropdown"
                       aria-expanded="false">

                        <i class="bi bi-person-circle"></i>
                        <span>Hesabım</span>

                    </a>

                    <ul class="dropdown-menu dropdown-menu-end"
                        aria-labelledby="guestAccountBtn">

                        <li>
                            <a class="dropdown-item" href="login.html">
                                <i class="bi bi-box-arrow-in-right"></i>
                                Giriş Yap
                            </a>
                        </li>

                        <li>
                            <a class="dropdown-item" href="register.html">
                                <i class="bi bi-person-plus"></i>
                                Kayıt Ol
                            </a>
                        </li>

                    </ul>
                </li>
            `;
        }

        mount.innerHTML = `
            <nav class="navbar navbar-expand-xl soluna-navbar"
                 aria-label="Ana Navigasyon">

                <div class="container">

                    <a class="navbar-brand soluna-logo" href="index.html">
                        ${PAW_SVG}
                        <span>${esc(settings.companyName || "Soluna")}<span>.</span></span>
                    </a>

                    <button class="navbar-toggler border-0"
                            type="button"
                            data-bs-toggle="collapse"
                            data-bs-target="#navbarSoluna"
                            aria-controls="navbarSoluna"
                            aria-expanded="false"
                            aria-label="Menüyü Aç">

                        <span class="navbar-toggler-icon"></span>

                    </button>

                    <div class="collapse navbar-collapse" id="navbarSoluna">

                        <ul class="navbar-nav ms-auto align-items-xl-center gap-xl-1">

                            <li class="nav-item">
                                <a class="nav-link soluna-nav-link ${isActive(["index.html", ""])}"
                                   href="index.html">
                                    Ana Sayfa
                                </a>
                            </li>

                            <!-- ÜRÜNLER -->

                            <li class="nav-item dropdown">

                                <div class="dropdown-split">

                                    <a class="nav-link soluna-nav-link ${isActive(["urunler.html", "urun-detay.html"])}"
                                       href="urunler.html">
                                        Ürünlerimiz
                                    </a>

                                    <button type="button"
                                            class="dropdown-toggle-split-btn"
                                            data-bs-toggle="dropdown"
                                            aria-expanded="false"
                                            aria-label="Ürünlerimiz alt menüsü">

                                        <i class="bi bi-chevron-down"></i>

                                    </button>

                                    <ul class="dropdown-menu">

                                        <li>
                                            <a class="dropdown-item" href="urunler.html?cat=kedi">
                                                <i class="bi bi-tag"></i> Kedi mamaları
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="urunler.html?cat=kopek">
                                                <i class="bi bi-tag"></i> Köpek mamaları
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="urunler.html?cat=kus">
                                                <i class="bi bi-tag"></i> Kuş yemleri
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="urunler.html?cat=mama">
                                                <i class="bi bi-basket2"></i> Mama çeşitleri
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="urunler.html?cat=oyuncak">
                                                <i class="bi bi-stars"></i> Oyuncaklar
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="urunler.html?cat=bakim">
                                                <i class="bi bi-droplet"></i> Bakım ve hijyen ürünleri
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="urunler.html?cat=aksesuar">
                                                <i class="bi bi-bag"></i> Tasma ve aksesuarlar
                                            </a>
                                        </li>
                                        <li>
                                            <a class="dropdown-item" href="urunler.html?cat=takviye">
                                                <i class="bi bi-capsule"></i> Vitamin ve takviyeler
                                            </a>
                                        </li>

                                        <li>
                                            <hr class="dropdown-divider my-1">
                                        </li>

                                        <li>
                                            <a class="dropdown-item fw-semibold" href="urunler.html">
                                                <i class="bi bi-grid"></i> Tüm ürünler
                                            </a>
                                        </li>

                                    </ul>

                                </div>
                            </li>

                            <!-- BİRİMLER -->

                            <li class="nav-item dropdown">

                                <div class="dropdown-split">

                                    <a class="nav-link soluna-nav-link ${isActive([
                                        "birimler.html",
                                        "hizmet-detay.html",
                                        "sahiplendirme.html",
                                        "hayvan-detay.html",
                                        "randevu.html"
                                    ])}" href="birimler.html">
                                        Birimlerimiz
                                    </a>

                                    <button type="button"
                                            class="dropdown-toggle-split-btn"
                                            data-bs-toggle="dropdown"
                                            aria-expanded="false"
                                            aria-label="Birimlerimiz alt menüsü">

                                        <i class="bi bi-chevron-down"></i>

                                    </button>

                                    <ul class="dropdown-menu">

                                        <li>
                                            <a class="dropdown-item" href="hizmet-detay.html?id=veteriner-klinigi">
                                                <i class="bi bi-hospital"></i> Veteriner kliniği
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="hizmet-detay.html?id=petshop">
                                                <i class="bi bi-shop"></i> Petshop
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="hizmet-detay.html?id=pet-kuafor">
                                                <i class="bi bi-scissors"></i> Pet kuaför
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="hizmet-detay.html?id=hayvan-bakim-hizmetleri">
                                                <i class="bi bi-heart-pulse"></i> Hayvan bakım hizmetleri
                                            </a>
                                        </li>

                                        <li>
                                            <a class="dropdown-item" href="sahiplendirme.html">
                                                <i class="bi bi-house-heart"></i> Sahiplendirme
                                            </a>
                                        </li>

                                        <li>
                                            <hr class="dropdown-divider my-1">
                                        </li>

                                        <li>
                                            <a class="dropdown-item fw-semibold" href="birimler.html">
                                                <i class="bi bi-layers"></i> Tüm birimlerimiz
                                            </a>
                                        </li>

                                    </ul>

                                </div>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link soluna-nav-link ${isActive(["hakkimizda.html"])}"
                                   href="hakkimizda.html">
                                    Hakkımızda
                                </a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link soluna-nav-link ${isActive(["misyon-vizyon.html"])}"
                                   href="misyon-vizyon.html">
                                    Misyon ve Vizyon
                                </a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link soluna-nav-link ${isActive(["duyurular.html"])}"
                                   href="duyurular.html">
                                    Duyurular
                                </a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link soluna-nav-link ${isActive(["istatistikler.html"])}"
                                   href="istatistikler.html">
                                    Sayılarla Soluna
                                </a>
                            </li>

                            <li class="nav-item">
                                <a class="nav-link soluna-nav-link ${isActive(["iletisim.html"])}"
                                   href="iletisim.html">
                                    İletişim
                                </a>
                            </li>

                            ${accountHtml}

                            <li class="nav-item ms-xl-1">

                                <a class="nav-link nav-cart-link ${isActive(["sepet.html", "odeme.html"])}"
                                   href="sepet.html"
                                   aria-label="Sepetim">

                                    <i class="bi bi-cart3"></i>
                                    <span>Sepetim</span>
                                    <span class="cart-badge-count" id="headerCartBadge">${cartCount}</span>

                                </a>

                            </li>

                        </ul>

                    </div>
                </div>
            </nav>
        `;
    }

    // ORTAK ALT MENÜ

    function renderFooter() {

        const mount = document.getElementById("solunaFooterMount");
        if (!mount) return;

        const settings = SolunaDB.getSettings();
        const pages = SolunaDB.getPages();
        const esc = SolunaDB.escapeHtml;

        mount.innerHTML = `
            <footer class="soluna-footer-clean">

                <div class="container">

                    <div class="row g-4">

                        <div class="col-lg-4 col-md-6">

                            <a class="soluna-logo text-white fs-4 d-inline-flex mb-3"
                               href="index.html">

                                ${PAW_SVG}
                                <span>${esc(settings.companyName || "Soluna")}<span>.</span></span>

                            </a>

                            <p class="small mb-3">
                                ${esc(pages.footerAbout)}
                            </p>

                            <div class="footer-social-links">

                                <a href="${esc(settings.instagram)}"
                                   target="_blank"
                                   rel="noopener"
                                   aria-label="Instagram">
                                    <i class="bi bi-instagram"></i>
                                </a>

                                <a href="${esc(settings.facebook)}"
                                   target="_blank"
                                   rel="noopener"
                                   aria-label="Facebook">
                                    <i class="bi bi-facebook"></i>
                                </a>

                                <a href="${esc(settings.twitter)}"
                                   target="_blank"
                                   rel="noopener"
                                   aria-label="X Twitter">
                                    <i class="bi bi-twitter-x"></i>
                                </a>

                                <a href="${esc(settings.youtube)}"
                                   target="_blank"
                                   rel="noopener"
                                   aria-label="YouTube">
                                    <i class="bi bi-youtube"></i>
                                </a>

                            </div>
                        </div>

                        <div class="col-lg-2 col-md-6">

                            <h5>Hızlı Erişim</h5>

                            <ul class="list-unstyled">

                                <li class="mb-2">
                                    <a href="index.html">Ana Sayfa</a>
                                </li>

                                <li class="mb-2">
                                    <a href="urunler.html">Ürünlerimiz</a>
                                </li>

                                <li class="mb-2">
                                    <a href="birimler.html">Birimlerimiz</a>
                                </li>

                                <li class="mb-2">
                                    <a href="sahiplendirme.html">Sahiplendirme</a>
                                </li>

                                <li class="mb-2">
                                    <a href="duyurular.html">Duyurular</a>
                                </li>

                                <li class="mb-2">
                                    <a href="istatistikler.html">Sayılarla Soluna</a>
                                </li>

                            </ul>
                        </div>

                        <div class="col-lg-2 col-md-6">

                            <h5>Kurumsal & Destek</h5>

                            <ul class="list-unstyled">

                                <li class="mb-2">
                                    <a href="hakkimizda.html">Hakkımızda</a>
                                </li>

                                <li class="mb-2">
                                    <a href="misyon-vizyon.html">Misyon ve Vizyon</a>
                                </li>

                                <li class="mb-2">
                                    <a href="randevu.html">Randevu Al</a>
                                </li>

                                <li class="mb-2">
                                    <a href="iletisim.html">İletişim & Şikâyet</a>
                                </li>

                                <li class="mb-2">
                                    <a href="profil.html">Hesabım</a>
                                </li>

                            </ul>
                        </div>

                        <div class="col-lg-4 col-md-6">

                            <h5>İletişim ve Çalışma Saatleri</h5>

                            <ul class="list-unstyled small">

                                <li class="mb-2 d-flex align-items-start gap-2">

                                    <i class="bi bi-geo-alt text-warning mt-1"></i>
                                    <span>${esc(settings.address)}</span>

                                </li>

                                <li class="mb-2 d-flex align-items-center gap-2">

                                    <i class="bi bi-telephone text-warning"></i>
                                    <span>${esc(settings.phone)} · Acil: ${esc(settings.emergencyPhone)}</span>

                                </li>

                                <li class="mb-2 d-flex align-items-center gap-2">

                                    <i class="bi bi-envelope text-warning"></i>
                                    <span>${esc(settings.email)}</span>

                                </li>

                                <li class="mb-2 d-flex align-items-center gap-2">

                                    <i class="bi bi-clock text-warning"></i>
                                    <span>${esc(settings.hours)}</span>

                                </li>

                            </ul>
                        </div>

                    </div>

                    <div class="footer-bottom-bar">

                        <div class="footer-credit">

                            <div>
                                Tasarım ve Geliştirme:
                                <strong>${esc(settings.designerName || "Gülayym Soltanova")}</strong>
                            </div>

                            <div>
                                ${esc(settings.designerUniversity || "Kocaeli Üniversitesi")}
                                |
                                ${esc(settings.designerDepartment || "Bilişim Sistemleri Mühendisliği")}
                            </div>

                            <div>
                                Bu web sitesi Web Tasarımı dersi kapsamında hazırlanmış bir öğrenci projesidir.
                            </div>

                            <div class="footer-template-credit">
                                Hazır şablon:
                                <a href="https://uicookies.com/demo/#pawprint"
                                   target="_blank"
                                   rel="noopener">uiCookies Pawprint</a>
                            </div>

                        </div>

                    </div>
                </div>
            </footer>
        `;
    }

    // ORTAK BİLDİRİMLER VE MODALLAR

    function ensureGlobalOverlays() {

        if (!document.getElementById("solunaToastContainer")) {

            const toastWrap = document.createElement("div");

            toastWrap.id = "solunaToastContainer";
            toastWrap.className = "soluna-toast-container";
            toastWrap.setAttribute("aria-live", "polite");

            document.body.appendChild(toastWrap);
        }

        if (!document.getElementById("solunaBackToTop")) {

            const btn = document.createElement("button");

            btn.id = "solunaBackToTop";
            btn.type = "button";
            btn.className = "back-to-top-btn";
            btn.setAttribute("aria-label", "Sayfanın başına dön");
            btn.innerHTML = `<i class="bi bi-arrow-up"></i>`;

            btn.addEventListener("click", function () {

                window.scrollTo({
                    top: 0,
                    behavior: "smooth"
                });

            });

            document.body.appendChild(btn);

            window.addEventListener("scroll", function () {
                btn.classList.toggle("show", window.scrollY > 300);
            });
        }

        if (!document.getElementById("solunaAuthRequiredModal")) {

            const modalHost = document.createElement("div");

            modalHost.innerHTML = `

                <!-- GİRİŞ GEREKLİ MODALI -->

                <div class="modal fade"
                     id="solunaAuthRequiredModal"
                     tabindex="-1"
                     aria-labelledby="solunaAuthModalLabel"
                     aria-hidden="true">

                    <div class="modal-dialog modal-dialog-centered">

                        <div class="modal-content border-0 shadow">

                            <div class="modal-header"
                                 style="background-color: var(--sol-primary); color: #fff;">

                                <h5 class="modal-title h6 text-white mb-0"
                                    id="solunaAuthModalLabel">

                                    <i class="bi bi-person-lock me-2"></i>
                                    Giriş Yapmanız Gerekiyor

                                </h5>

                                <button type="button"
                                        class="btn-close btn-close-white"
                                        data-bs-dismiss="modal"
                                        aria-label="Kapat">
                                </button>

                            </div>

                            <div class="modal-body p-4">

                                <p class="mb-2 fw-semibold text-dark"
                                   id="solunaAuthRequiredText">

                                    Bu işlemi gerçekleştirmek için hesabınıza giriş yapmanız gerekmektedir.

                                </p>

                                <p class="small text-muted mb-0">

                                    Giriş yaptıktan sonra kaldığınız sayfaya otomatik olarak yönlendirileceksiniz.

                                </p>

                            </div>

                            <div class="modal-footer bg-light">

                                <a id="solunaAuthModalRegisterBtn"
                                   href="register.html"
                                   class="btn btn-soluna-outline btn-sm">

                                    <i class="bi bi-person-plus"></i>
                                    Kayıt Ol

                                </a>

                                <a id="solunaAuthModalLoginBtn"
                                   href="login.html"
                                   class="btn btn-soluna btn-sm">

                                    <i class="bi bi-box-arrow-in-right"></i>
                                    Giriş Yap

                                </a>

                            </div>
                        </div>
                    </div>
                </div>

                <!-- DUYURU DETAY MODALI -->

                <div class="modal fade"
                     id="duyuruModal"
                     tabindex="-1"
                     aria-labelledby="duyuruModalLabel"
                     aria-hidden="true">

                    <div class="modal-dialog modal-dialog-centered modal-lg">

                        <div class="modal-content border-0 shadow">

                            <div class="modal-header bg-light">

                                <div>

                                    <span id="duyuruModalCategory"
                                          class="badge bg-success-subtle text-success mb-1">
                                        Duyuru
                                    </span>

                                    <h5 class="modal-title h5 fw-bold mb-0"
                                        id="duyuruModalLabel">
                                        Duyuru Başlığı
                                    </h5>

                                    <small class="text-muted"
                                           id="duyuruModalDate">
                                    </small>

                                </div>

                                <button type="button"
                                        class="btn-close"
                                        data-bs-dismiss="modal"
                                        aria-label="Kapat">
                                </button>

                            </div>

                            <div class="modal-body p-4">

                                <img id="duyuruModalImg"
                                     alt="Duyuru Görseli"
                                     class="img-fluid rounded mb-3 w-100"
                                     style="max-height: 320px; object-fit: cover;">

                                <p id="duyuruModalBody"
                                   class="text-secondary"
                                   style="line-height: 1.75; white-space: pre-line;">
                                </p>

                                <div id="duyuruModalAttachments" class="mt-3"></div>

                            </div>

                            <div class="modal-footer bg-light">

                                <button type="button"
                                        class="btn btn-secondary btn-sm"
                                        data-bs-dismiss="modal">
                                    Kapat
                                </button>

                                <a href="iletisim.html"
                                   class="btn btn-soluna btn-sm">
                                    Bilgi Al & İletişim
                                </a>

                            </div>
                        </div>
                    </div>
                </div>

                <!-- İŞLEM ONAY MODALI -->

                <div class="modal fade"
                     id="solunaConfirmModal"
                     tabindex="-1"
                     aria-labelledby="solunaConfirmTitle"
                     aria-hidden="true">

                    <div class="modal-dialog modal-dialog-centered modal-sm">

                        <div class="modal-content border-0 shadow">

                            <div class="modal-header bg-light">

                                <h6 class="modal-title fw-bold mb-0"
                                    id="solunaConfirmTitle">
                                    İşlem Onayı
                                </h6>

                                <button type="button"
                                        class="btn-close"
                                        data-bs-dismiss="modal"
                                        aria-label="Kapat">
                                </button>

                            </div>

                            <div class="modal-body small text-secondary"
                                 id="solunaConfirmMessage">

                                Bu işlemi onaylıyor musunuz?

                            </div>

                            <div class="modal-footer bg-light">

                                <button type="button"
                                        class="btn btn-sm btn-outline-secondary"
                                        data-bs-dismiss="modal">
                                    Vazgeç
                                </button>

                                <button type="button"
                                        class="btn btn-sm btn-danger"
                                        id="solunaConfirmOkBtn">
                                    Onayla
                                </button>

                            </div>
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(modalHost);
        }
    }

    // BİLDİRİM GÖSTERME

    function showToast(message, type) {

        ensureGlobalOverlays();

        const container = document.getElementById("solunaToastContainer");
        if (!container) return;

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
            <i class="bi ${iconClass} fs-5 flex-shrink-0"></i>
            <div class="flex-grow-1">
                ${SolunaDB.escapeHtml(message)}
            </div>
        `;

        container.appendChild(toast);

        setTimeout(function () {
            toast.remove();
        }, 3600);
    }

    // İŞLEM ONAYI

    function showConfirm(message, onConfirm, title) {

        ensureGlobalOverlays();

        const modalEl = document.getElementById("solunaConfirmModal");
        const titleEl = document.getElementById("solunaConfirmTitle");
        const msgEl = document.getElementById("solunaConfirmMessage");
        const okBtn = document.getElementById("solunaConfirmOkBtn");

        if (titleEl) {
            titleEl.textContent = title || "İşlem Onayı";
        }

        if (msgEl) {
            msgEl.textContent = message;
        }

        const clonedBtn = okBtn.cloneNode(true);

        okBtn.parentNode.replaceChild(clonedBtn, okBtn);

        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

        clonedBtn.addEventListener("click", function () {

            modal.hide();

            if (typeof onConfirm === "function") {
                onConfirm();
            }

        });

        modal.show();
    }

    // SEPET ÜRÜN SAYISI

    function getCustomerCartCount() {

        const customer = SolunaAuth.getCustomerSession();

        if (!customer) return 0;

        const carts = SolunaDB.getAllCarts();
        const items = carts[customer.id] || [];

        return items.reduce(function (sum, item) {
            return sum + (Number(item.quantity) || 0);
        }, 0);
    }

    function updateCartBadge() {

        const badge = document.getElementById("headerCartBadge");

        if (badge) {
            badge.textContent = getCustomerCartCount();
        }
    }

    // DUYURU DETAYLARI VE EK DOSYALAR

    async function openAnnouncementModal(id) {

        ensureGlobalOverlays();

        const item = SolunaDB.getAnnouncements().find(a => a.id === id);

        if (!item) return;

        const esc = SolunaDB.escapeHtml;

        document.getElementById("duyuruModalLabel").textContent = item.title;

        document.getElementById("duyuruModalCategory").textContent = item.category;

        document.getElementById("duyuruModalDate").textContent =
            SolunaDB.formatDateTr(item.publishDate);

        document.getElementById("duyuruModalBody").textContent = item.content;

        const imgEl = document.getElementById("duyuruModalImg");

        if (item.coverImageId) {

            const fileRec = await SolunaFiles
                .getFile(item.coverImageId)
                .catch(() => null);

            imgEl.src = fileRec
                ? URL.createObjectURL(fileRec.blob)
                : (item.coverImage || "");

        } else {

            imgEl.src = item.coverImage ||
                "https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=800";

        }

        imgEl.style.display = imgEl.getAttribute("src") ? "block" : "none";

        const attachBox = document.getElementById("duyuruModalAttachments");

        attachBox.innerHTML = "";

        const blocks = [];

        // PDF DOSYASI

        if (item.pdfFileId) {

            const pdfRec = await SolunaFiles
                .getFile(item.pdfFileId)
                .catch(() => null);

            if (pdfRec) {

                const url = URL.createObjectURL(pdfRec.blob);

                blocks.push(`
                    <a href="${url}"
                       download="${esc(pdfRec.name)}"
                       target="_blank"
                       rel="noopener"
                       class="btn btn-sm btn-outline-danger">

                        <i class="bi bi-file-earmark-pdf-fill me-1"></i>

                        ${esc(pdfRec.name)}
                        (${SolunaFiles.formatSize(pdfRec.size)})

                    </a>
                `);
            }
        }

        // WORD DOSYASI

        if (item.wordFileId) {

            const wordRec = await SolunaFiles
                .getFile(item.wordFileId)
                .catch(() => null);

            if (wordRec) {

                const url = URL.createObjectURL(wordRec.blob);

                blocks.push(`
                    <a href="${url}"
                       download="${esc(wordRec.name)}"
                       class="btn btn-sm btn-outline-primary">

                        <i class="bi bi-file-earmark-word-fill me-1"></i>

                        ${esc(wordRec.name)}
                        (${SolunaFiles.formatSize(wordRec.size)})

                    </a>
                `);
            }
        }

        if (blocks.length > 0) {

            const docWrap = document.createElement("div");

            docWrap.className = "p-3 bg-light rounded border mb-3";

            docWrap.innerHTML = `
                <div class="small fw-bold mb-2">
                    Ek Dokümanlar:
                </div>

                <div class="d-flex flex-wrap gap-2">
                    ${blocks.join("")}
                </div>
            `;

            attachBox.appendChild(docWrap);
        }

        // EK GÖRSELLER

        if (
            Array.isArray(item.extraImageIds) &&
            item.extraImageIds.length > 0
        ) {

            const galleryWrap = document.createElement("div");

            galleryWrap.className = "p-3 bg-light rounded border";

            galleryWrap.innerHTML = `
                <div class="small fw-bold mb-2">
                    Ek Görseller:
                </div>

                <div class="row g-2" id="duyuruExtraGallery"></div>
            `;

            attachBox.appendChild(galleryWrap);

            const galleryRow = galleryWrap.querySelector("#duyuruExtraGallery");

            for (const imgId of item.extraImageIds) {

                const rec = await SolunaFiles
                    .getFile(imgId)
                    .catch(() => null);

                if (rec) {

                    const url = URL.createObjectURL(rec.blob);

                    const col = document.createElement("div");

                    col.className = "col-4 col-md-3";

                    col.innerHTML = `
                        <a href="${url}" target="_blank" rel="noopener">

                            <img src="${url}"
                                 alt="${esc(rec.name)}"
                                 class="img-fluid rounded border"
                                 style="height: 85px; width: 100%; object-fit: cover;">

                        </a>
                    `;

                    galleryRow.appendChild(col);
                }
            }
        }

        const modalEl = document.getElementById("duyuruModal");

        bootstrap.Modal.getOrCreateInstance(modalEl).show();
    }

    // INDEXEDDB GÖRSELLERİNİ YÜKLEME

    async function hydrateFileImages(rootEl) {

        const imgs = (rootEl || document)
            .querySelectorAll("img[data-file-id]");

        for (const img of imgs) {

            const fid = img.getAttribute("data-file-id");

            if (!fid) continue;

            const rec = await SolunaFiles
                .getFile(fid)
                .catch(() => null);

            if (rec && rec.blob) {
                img.src = URL.createObjectURL(rec.blob);
            }
        }
    }

    // SAYFA AÇILDIĞINDA

    document.addEventListener("DOMContentLoaded", function () {

        renderHeader();
        renderFooter();
        ensureGlobalOverlays();
        hydrateFileImages(document);

    });

    return {
        renderHeader,
        renderFooter,
        showToast,
        showConfirm,
        updateCartBadge,
        openAnnouncementModal,
        hydrateFileImages,
        PAW_SVG
    };

})();

window.openDuyuruModal = function (id) {

    SolunaUI.openAnnouncementModal(id);

};
