
/* SOLUNA - KİMLİK DOĞRULAMA VE YÖNETİCİ HESAPLARI */

const SolunaAuth = (function () {

    const CUSTOMER_SESSION_KEY = "soluna_customer_session_v1";
    const ADMIN_SESSION_KEY = "soluna_admin_session_v1";
    const ADMINS_KEY = "soluna_admin_accounts_v1";

    function clean(value) {
        return String(value || "").trim();
    }

    function normalize(value) {
        return clean(value).toLowerCase();
    }

    function publicProfile(account) {
        const { password, ...profile } = account;
        return profile;
    }

    /* YÖNETİCİ VERİLERİ */

    function readAdmins() {
        const raw = localStorage.getItem(ADMINS_KEY);

        if (raw !== null) {
            const accounts = JSON.parse(raw);

            if (!Array.isArray(accounts)) {
                throw new Error("Yönetici verileri geçersiz.");
            }

            return accounts;
        }

        const accounts = [
            {
                id: "admin_001",
                username: "admin",
                password: "Soluna123",
                displayName: "Dr. Gülşirin Kurbanova",
                title: "Soluna Başhekimi & Yönetici",
                active: true,
                createdAt: new Date().toISOString()
            }
        ];

        localStorage.setItem(
            ADMINS_KEY,
            JSON.stringify(accounts)
        );

        return accounts;
    }

    function saveAdmins(accounts) {
        try {
            localStorage.setItem(
                ADMINS_KEY,
                JSON.stringify(accounts)
            );

            return true;

        } catch (error) {
            console.error(error);
            return false;
        }
    }

    /* OTURUM İŞLEMLERİ */

    function clearSessions() {
        sessionStorage.removeItem(CUSTOMER_SESSION_KEY);
        sessionStorage.removeItem(ADMIN_SESSION_KEY);
    }

    function getCustomerSession() {
        try {
            const session = JSON.parse(
                sessionStorage.getItem(CUSTOMER_SESSION_KEY)
            );

            if (!session || session.role !== "customer") {
                return null;
            }

            const customer = SolunaDB.getCustomers().find(
                c => c.id === session.id
            );

            if (!customer) return null;

            return {
                ...publicProfile(customer),
                role: "customer",
                loginAt: session.loginAt
            };

        } catch (error) {
            return null;
        }
    }

    function getAdminSession() {
        try {
            const session = JSON.parse(
                sessionStorage.getItem(ADMIN_SESSION_KEY)
            );

            if (!session || session.role !== "admin") {
                return null;
            }

            const admin = readAdmins().find(
                a => a.id === session.id && a.active !== false
            );

            if (!admin) return null;

            return {
                ...publicProfile(admin),
                role: "admin",
                loginAt: session.loginAt
            };

        } catch (error) {
            return null;
        }
    }

    function isCustomerLoggedIn() {
        return getCustomerSession() !== null;
    }

    function isAdminLoggedIn() {
        return getAdminSession() !== null;
    }

    function startSession(account, role) {
        clearSessions();

        const session = {
            id: account.id,
            role: role,
            loginAt: new Date().toISOString()
        };

        const key = role === "admin"
            ? ADMIN_SESSION_KEY
            : CUSTOMER_SESSION_KEY;

        sessionStorage.setItem(
            key,
            JSON.stringify(session)
        );
    }

    /* GÜVENLİ YÖNLENDİRME */

    function safeRedirect(value) {

        const allowedPages = [
            "index.html",
            "profil.html",
            "urunler.html",
            "urun-detay.html",
            "sepet.html",
            "odeme.html",
            "favoriler.html",
            "siparislerim.html",
            "randevu.html",
            "randevularim.html",
            "sahiplendirme.html",
            "hayvan-detay.html",
            "hizmet-detay.html",
            "birimler.html",
            "iletisim.html",
            "duyurular.html",
            "hakkimizda.html",
            "misyon-vizyon.html",
            "istatistikler.html"
        ];

        try {
            const target = clean(value);

            if (!target) return "profil.html";

            const page = target.split(/[?#]/)[0];

            if (!allowedPages.includes(page)) {
                return "profil.html";
            }

            return target;

        } catch (error) {
            return "profil.html";
        }
    }

    /* MÜŞTERİ KAYDI */

    function registerCustomer({
        firstName,
        lastName,
        email,
        phone,
        password,
        passwordConfirm
    }) {

        const cleanFirst = clean(firstName);
        const cleanLast = clean(lastName);
        const cleanEmail = normalize(email);
        const cleanPhone = clean(phone);

        if (
            !cleanFirst ||
            !cleanLast ||
            !cleanEmail ||
            !cleanPhone ||
            !password
        ) {
            return {
                ok: false,
                message: "Lütfen tüm zorunlu alanları doldurunuz."
            };
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(cleanEmail)) {
            return {
                ok: false,
                message: "Geçerli bir e-posta adresi giriniz."
            };
        }

        if (
            cleanEmail.startsWith("admin@") ||
            readAdmins().some(
                a => normalize(a.username) === cleanEmail
            )
        ) {
            return {
                ok: false,
                message: "Bu e-posta adresi kullanılamaz."
            };
        }

        if (cleanPhone.replace(/\D/g, "").length < 10) {
            return {
                ok: false,
                message: "Geçerli bir telefon numarası giriniz."
            };
        }

        if (password.length < 6) {
            return {
                ok: false,
                message: "Şifre en az 6 karakter olmalıdır."
            };
        }

        if (password !== passwordConfirm) {
            return {
                ok: false,
                message: "Şifreler birbiriyle eşleşmiyor."
            };
        }

        const customers = SolunaDB.getCustomers();

        if (customers.some(
            c => normalize(c.email) === cleanEmail
        )) {
            return {
                ok: false,
                message: "Bu e-posta adresi zaten kayıtlı."
            };
        }

        const customer = {
            id: SolunaDB.generateId("cust"),
            firstName: cleanFirst,
            lastName: cleanLast,
            email: cleanEmail,
            phone: cleanPhone,
            password: password,
            addresses: [],
            createdAt: new Date().toISOString()
        };

        customers.push(customer);

        if (SolunaDB.saveCustomers(customers) === false) {
            return {
                ok: false,
                message: "Hesap kaydedilemedi."
            };
        }

        startSession(customer, "customer");

        return {
            ok: true,
            customer: publicProfile(customer)
        };
    }

    /* MÜŞTERİ GİRİŞİ */

    function loginCustomer(email, password) {

        const customer = SolunaDB.getCustomers().find(
            c =>
                normalize(c.email) === normalize(email) &&
                c.password === password &&
                c.active !== false
        );

        if (!customer) {
            return {
                ok: false,
                message: "E-posta veya şifre hatalı."
            };
        }

        startSession(customer, "customer");

        return {
            ok: true,
            role: "customer",
            customer: publicProfile(customer)
        };
    }

    /* YÖNETİCİ GİRİŞİ */

    function loginAdmin(username, password) {

        const admin = readAdmins().find(
            a =>
                normalize(a.username) === normalize(username) &&
                a.password === password &&
                a.active !== false
        );

        if (!admin) {
            return {
                ok: false,
                message: "Kullanıcı adı veya şifre hatalı."
            };
        }

        startSession(admin, "admin");

        return {
            ok: true,
            role: "admin",
            admin: getAdminSession()
        };
    }

    /* ORTAK GİRİŞ SİSTEMİ */

    function login(identifier, password, redirect) {

        const username = normalize(identifier);

        if (!username || !password) {
            return {
                ok: false,
                message: "Lütfen giriş bilgilerinizi doldurunuz."
            };
        }

        try {
            const adminExists = readAdmins().some(
                a => normalize(a.username) === username
            );

            if (adminExists) {

                const result = loginAdmin(username, password);

                if (result.ok) {
                    result.redirect = "admin/index.html";
                }

                return result;
            }

            const result = loginCustomer(username, password);

            if (result.ok) {
                result.redirect = safeRedirect(redirect);
            }

            return result;

        } catch (error) {
            return {
                ok: false,
                message: "Giriş sırasında bir hata oluştu."
            };
        }
    }

    /* YÖNETİCİ HESAPLARI LİSTESİ */

    function getAdmins() {

        if (!isAdminLoggedIn()) return [];

        return readAdmins().map(publicProfile);
    }

    /* YENİ YÖNETİCİ EKLEME */

    function createAdmin(payload) {

        if (!isAdminLoggedIn()) {
            return {
                ok: false,
                message: "Yetkisiz işlem."
            };
        }

        const username = normalize(payload.username);
        const displayName = clean(payload.displayName);
        const password = payload.password || "";
        const title = clean(payload.title) || "Yönetici";

        if (
            !/^[a-z0-9_.-]{3,40}$/.test(username) ||
            !displayName ||
            password.length < 8
        ) {
            return {
                ok: false,
                message: "Geçerli kullanıcı adı, ad soyad ve en az 8 karakterli şifre giriniz."
            };
        }

        const accounts = readAdmins();

        if (accounts.some(
            a => normalize(a.username) === username
        )) {
            return {
                ok: false,
                message: "Bu kullanıcı adı zaten kullanılıyor."
            };
        }

        const admin = {
            id: SolunaDB.generateId("admin"),
            username: username,
            displayName: displayName,
            password: password,
            title: title,
            active: true,
            createdAt: new Date().toISOString()
        };

        accounts.push(admin);

        if (!saveAdmins(accounts)) {
            return {
                ok: false,
                message: "Yönetici kaydedilemedi."
            };
        }

        return {
            ok: true,
            admin: publicProfile(admin)
        };
    }

    /* YÖNETİCİ BİLGİLERİNİ GÜNCELLEME */

    function updateAdmin(id, payload) {

        const currentAdmin = getAdminSession();

        if (!currentAdmin) {
            return {
                ok: false,
                message: "Yetkisiz işlem."
            };
        }

        const accounts = readAdmins();
        const admin = accounts.find(a => a.id === id);

        if (!admin) {
            return {
                ok: false,
                message: "Yönetici bulunamadı."
            };
        }

        const username = normalize(
            payload.username ?? admin.username
        );

        const displayName = clean(
            payload.displayName ?? admin.displayName
        );

        const active = typeof payload.active === "boolean"
            ? payload.active
            : admin.active !== false;

        if (
            !/^[a-z0-9_.-]{3,40}$/.test(username) ||
            !displayName
        ) {
            return {
                ok: false,
                message: "Kullanıcı adı ve ad soyad geçersiz."
            };
        }

        if (accounts.some(
            a => a.id !== id &&
                 normalize(a.username) === username
        )) {
            return {
                ok: false,
                message: "Bu kullanıcı adı zaten kullanılıyor."
            };
        }

        if (
            !active &&
            admin.active !== false &&
            accounts.filter(a => a.active !== false).length <= 1
        ) {
            return {
                ok: false,
                message: "Son aktif yönetici pasifleştirilemez."
            };
        }

        if (!active && currentAdmin.id === id) {
            return {
                ok: false,
                message: "Kendi hesabınızı pasifleştiremezsiniz."
            };
        }

        if (
            payload.password &&
            payload.password.length < 8
        ) {
            return {
                ok: false,
                message: "Yeni şifre en az 8 karakter olmalıdır."
            };
        }

        admin.username = username;
        admin.displayName = displayName;
        admin.title = clean(
            payload.title ?? admin.title
        ) || "Yönetici";

        admin.active = active;

        if (payload.password) {
            admin.password = payload.password;
        }

        if (!saveAdmins(accounts)) {
            return {
                ok: false,
                message: "Değişiklikler kaydedilemedi."
            };
        }

        return {
            ok: true,
            admin: publicProfile(admin)
        };
    }

    /* YÖNETİCİ SİLME */

    function deleteAdmin(id) {

        const currentAdmin = getAdminSession();

        if (!currentAdmin) {
            return {
                ok: false,
                message: "Yetkisiz işlem."
            };
        }

        if (currentAdmin.id === id) {
            return {
                ok: false,
                message: "Kendi hesabınızı silemezsiniz."
            };
        }

        const accounts = readAdmins();
        const admin = accounts.find(a => a.id === id);

        if (!admin) {
            return {
                ok: false,
                message: "Yönetici bulunamadı."
            };
        }

        const remaining = accounts.filter(a => a.id !== id);

        if (!remaining.some(a => a.active !== false)) {
            return {
                ok: false,
                message: "En az bir aktif yönetici bulunmalıdır."
            };
        }

        if (!saveAdmins(remaining)) {
            return {
                ok: false,
                message: "Yönetici silinemedi."
            };
        }

        return { ok: true };
    }

    /* MÜŞTERİ ÇIKIŞI */

    function logoutCustomer(redirectTo) {

        sessionStorage.removeItem(CUSTOMER_SESSION_KEY);

        if (redirectTo !== false) {
            window.location.href = redirectTo || "index.html";
        }
    }

    /* YÖNETİCİ ÇIKIŞI */

    function logoutAdmin() {

        sessionStorage.removeItem(ADMIN_SESSION_KEY);

        window.location.href = "../login.html";
    }

    /* MÜŞTERİ İŞLEM KONTROLÜ */

    function requireCustomerAction(actionDescription) {

        if (isCustomerLoggedIn()) return true;

        const returnUrl = encodeURIComponent(
            window.location.pathname.split("/").pop() +
            window.location.search
        );

        const descEl = document.getElementById(
            "solunaAuthRequiredText"
        );

        const loginBtn = document.getElementById(
            "solunaAuthModalLoginBtn"
        );

        const registerBtn = document.getElementById(
            "solunaAuthModalRegisterBtn"
        );

        if (descEl) {
            descEl.textContent =
                (actionDescription || "Bu işlemi gerçekleştirmek") +
                " için hesabınıza giriş yapmanız gerekmektedir.";
        }

        if (loginBtn) {
            loginBtn.href = "login.html?redirect=" + returnUrl;
        }

        if (registerBtn) {
            registerBtn.href = "register.html?redirect=" + returnUrl;
        }

        const modalEl = document.getElementById(
            "solunaAuthRequiredModal"
        );

        if (modalEl && window.bootstrap) {

            bootstrap.Modal
                .getOrCreateInstance(modalEl)
                .show();

        } else {

            window.location.href =
                "login.html?redirect=" + returnUrl;
        }

        return false;
    }

    /* MÜŞTERİ SAYFASI KORUMASI */

    function guardCustomerPage() {

        const customer = getCustomerSession();

        if (!customer) {

            const returnUrl = encodeURIComponent(
                window.location.pathname.split("/").pop() +
                window.location.search
            );

            window.location.replace(
                "login.html?redirect=" + returnUrl
            );

            return null;
        }

        return customer;
    }

    /* YÖNETİCİ SAYFASI KORUMASI */

    function guardAdminPage() {

        const admin = getAdminSession();

        if (!admin) {
            window.location.replace("../login.html");
            return null;
        }

        return admin;
    }

    return {
        login,
        safeRedirect,
        getCustomerSession,
        isCustomerLoggedIn,
        registerCustomer,
        loginCustomer,
        logoutCustomer,
        requireCustomerAction,
        guardCustomerPage,
        getAdminSession,
        isAdminLoggedIn,
        loginAdmin,
        guardAdminPage,
        logoutAdmin,
        getAdmins,
        createAdmin,
        updateAdmin,
        deleteAdmin
    };

})();
