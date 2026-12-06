/* ==========================================================
   SOLUNA - MERKEZİ VERİ YÖNETİM KATMANI (LocalStorage + IndexedDB)
   İleride sunucu/veritabanı API'sine kolayca dönüştürülebilir modüler yapı
   ========================================================== */

const SolunaDB = (function () {
    const KEYS = {
        CUSTOMERS: "soluna_customers_v1",
        PRODUCTS: "soluna_products_v1",
        CATEGORIES: "soluna_categories_v1",
        CARTS: "soluna_carts_v1",
        ORDERS: "soluna_orders_v1",
        APPOINTMENTS: "soluna_appointments_v1",
        ANNOUNCEMENTS: "soluna_announcements_v1",
        SLIDERS: "soluna_sliders_v1",
        UNITS: "soluna_units_v1",
        ANIMALS: "soluna_animals_v1",
        ADOPTIONS: "soluna_adoptions_v1",
        MESSAGES: "soluna_messages_v1",
        FAVORITES: "soluna_favorites_v1",
        SETTINGS: "soluna_settings_v1",
        PAGES: "soluna_pages_v1",
        STAFF: "soluna_staff_v1"
    };

    // XSS önleme: kullanıcı verilerini güvenli metne çevirir
    function escapeHtml(text) {
        if (text === null || text === undefined) return "";
        return String(text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }

    function generateId(prefix) {
        return `${prefix}_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`;
    }

    function formatPrice(amount) {
        const num = Number(amount) || 0;
        return "₺" + num.toLocaleString("tr-TR", { minimumFractionDigits: 0, maximumFractionDigits: 2 });
    }

    function formatDateTr(isoDate) {
        if (!isoDate) return "";
        const d = new Date(isoDate);
        if (Number.isNaN(d.getTime())) return isoDate;
        return d.toLocaleDateString("tr-TR", { day: "2-digit", month: "long", year: "numeric" });
    }

    function getStore(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            if (raw === null) return fallback;
            return JSON.parse(raw);
        } catch (err) {
            console.error("LocalStorage okuma hatası:", key, err);
            return fallback;
        }
    }

    function setStore(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch (err) {
            console.error("LocalStorage yazma hatası:", key, err);
            const message = "Tarayıcı depolama alanı doldu veya kayıt yazılamadı. Büyük dosyaları daha küçük boyutta yükleyin.";
            if (window.SolunaUI && typeof SolunaUI.showToast === "function") {
                SolunaUI.showToast(message, "error");
            } else if (window.SolunaAdminUI && typeof SolunaAdminUI.showToast === "function") {
                SolunaAdminUI.showToast(message, "error");
            }
            return false;
        }
    }

    function resolveAsset(path) {
        if (!path) return "";
        const value = String(path);
        if (/^(https?:|data:|blob:)/i.test(value)) return value;
        const clean = value.replace(/^(\.\/|\.\.\/)+/, "");
        const inAdmin = /\/admin\//i.test(String(window.location.pathname).replace(/\\/g, "/"));
        return (inAdmin ? "../" : "") + clean;
    }

    // ==========================================================
    // BAŞLANGIÇ VERİLERİ (Yalnızca ilk kurulumda oluşturulur)
    // ==========================================================
    const SEED = {
        settings: {
            companyName: "Soluna",
            tagline: "Veteriner Kliniği, Petshop ve Sahiplendirme Merkezi",
            address: "Kocaeli Üniversitesi, Umuttepe Yerleşkesi, 41001 İzmit/Kocaeli",
            isDemoAddress: true,
            phone: "+90 (500) 000 00 00",
            emergencyPhone: "+90 (511) 111 11 11",
            email: "soluna@gmail.com",
            hours: "Veteriner Kliniği: 7/24 Açık | Petshop ve Kuaför: 08.30–20.00",
            instagram: "https://instagram.com",
            facebook: "https://facebook.com",
            twitter: "https://twitter.com",
            youtube: "https://youtube.com",
            mapsEmbedUrl: "https://maps.google.com/maps?q=Kocaeli%20Universitesi%20Umuttepe%20Yerleskesi&t=&z=15&ie=UTF8&iwloc=&output=embed",
            designerName: "Gülayym Soltanova",
            designerUniversity: "Kocaeli Üniversitesi",
            designerFaculty: "Teknoloji Fakültesi",
            designerDepartment: "Bilişim Sistemleri Mühendisliği",
            designerClass: "3. Sınıf"
        },

        pages: {
            homeHeroBadge: "Doğal ve Güvenilir Bakım",
            homeServicesTitle: "Can Dostlarımızın İhtiyacı Olan Her Şey",
            homeServicesDesc: "Klinik tedavisi, güvenilir beslenme, pet kuaför ve sıcak bir yuva için uzman ekibimizle hizmetinizdeyiz.",
            aboutStoryTitle: "Her Canlının Sevgi Dolu Bir Yaşama Hakkı Var",
            aboutStoryParagraph1: "Soluna, evcil dostlarımızın ve sokaktaki canların sağlıklı, güvenli ve huzurlu bir yaşam sürmesi amacıyla veteriner hekimliği, nitelikli petshop ürünleri ve etik sahiplendirme hizmetlerini tek çatı altında buluşturan bütüncül bir merkezdir.",
            aboutStoryParagraph2: "Bizim için hekimlik yalnızca tedavi uygulamak değil; koruyucu sağlık bilincini yaymak, doğru beslenme konusunda ailelere rehberlik etmek ve sahipsiz canlara kalıcı yuvalar kazandırmaktır.",
            missionQuote: "Her canlının acısız, sağlıklı ve sevgi dolu bir hayat sürmesini sağlamak.",
            missionText: "Modern veteriner tıbbının olanaklarını şefkatli bir yaklaşımla birleştirerek koruyucu hekimlik, güvenilir besin tedariki ve etik sahiplendirme süreçlerini şeffaf biçimde yürütmek.",
            visionQuote: "Sokakta sahipsiz, bakımsız ve hasta tek bir canın kalmadığı bir gelecek.",
            visionText: "Veteriner kliniği, seçkin petshop ve rehabilitasyon alanında örnek gösterilen, dijital sağlık takibiyle ailelerin hayatını kolaylaştıran güvenilir bir yaşam merkezi olmak.",
            unitsIntro: "Kliniğimiz, petshop reyonumuz, pet kuaförümüz, hayvan bakım hizmetlerimiz ve sahiplendirme birimimizle dostlarınıza kapsamlı hizmet sunuyoruz.",
            servicesNote: "Tüm klinik, bakım ve ürün hizmetlerimiz uzman veteriner hekimlerimiz gözetiminde yürütülmektedir.",
            contactIntro: "Muayene randevusu, ürün danışmanlığı, sahiplenme başvurusu veya öneri ve şikâyetleriniz için bizimle iletişime geçebilirsiniz.",
            footerAbout: "Can dostlarımızın sağlığı, mutluluğu ve yaşam kalitesi için veteriner hekimliği, hekim onaylı petshop ürünleri ve etik sahiplendirmeyi tek çatıda buluşturan yaşam merkezi."
        },

        categories: [
            { id: "kedi", name: "Kedi Mamaları", description: "Yavru ve yetişkin kediler için kuru mamalar.", image: "fotolar/urunler/kedi-mamasi.jpeg", active: true },
            { id: "kopek", name: "Köpek Mamaları", description: "Yetişkin ve büyük ırk köpekler için kuru mamalar.", image: "fotolar/urunler/kopek-mamasi.jpeg", active: true },
            { id: "kus", name: "Kuş Yemleri", description: "Muhabbet kuşları için tahıl ve tohum karışımları.", image: "fotolar/urunler/kus-yemi.jpeg", active: true },
            { id: "mama", name: "Mama Çeşitleri", description: "Kedi, köpek ve kuşlar için mama ve yem seçenekleri.", image: "fotolar/urunler/kopek-mamasi.jpeg", active: true },
            { id: "oyuncak", name: "Oyuncaklar", description: "Zekâ geliştirici, doğal kauçuk ve sisal tırmalama oyuncakları.", image: "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=600", active: true },
            { id: "bakim", name: "Bakım ve Hijyen Ürünleri", description: "Medikal şampuanlar, tüy fırçaları, malt macunlar ve hijyen ürünleri.", image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=600", active: true },
            { id: "aksesuar", name: "Tasma ve Aksesuarlar", description: "Tasmalar, taşıma çantaları ve günlük kullanım aksesuarları.", image: "fotolar/urunler/tasma.jpeg", active: true },
            { id: "takviye", name: "Vitamin ve Besin Takviyeleri", description: "Kedi ve köpekler için malt macunu ve besin takviyeleri.", image: "fotolar/urunler/malt.jpeg", active: true }
        ],

        products: [
            {
                id: "premium-kedi-mamasi",
                name: "Royal Canin Kitten Yavru Kedi Maması",
                brand: "Royal Canin",
                category: "kedi",
                tags: ["kedi", "mama"],
                species: "Kedi",
                ageGroup: "12 aya kadar",
                price: 749,
                discountPrice: 679,
                stock: 34,
                unit: "Kuru mama",
                badge: "Yavru",
                image: "fotolar/urunler/kedi-mamasi.jpeg",
                description: "Royal Canin Kitten, ambalajında 12 aya kadar yavru kediler için belirtildiği kuru mamadır. Poşette bağışıklık sistemi ve beyin gelişimi ifadeleri yer alır. Ambalajın görünen yüzünde kilogram bilgisi yoktur.",
                features: [
                    "Marka: Royal Canin",
                    "Çeşit: Kitten",
                    "Yaş grubu: 12 aya kadar",
                    "Kuru mama"
                ],
                usage: "Günlük miktar için ambalajdaki besleme tablosunu izleyiniz. Temiz su her zaman erişilebilir olmalıdır. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            },
            {
                id: "royal-canin-kopek",
                name: "Reflex Plus Maxi Kuzu Etli ve Pirinçli Yetişkin Köpek Maması 18 kg",
                brand: "Reflex Plus",
                category: "kopek",
                tags: ["kopek", "mama"],
                species: "Köpek",
                ageGroup: "Yetişkin",
                size: "Büyük ırk",
                price: 1890,
                discountPrice: 1690,
                stock: 18,
                unit: "18 kg",
                badge: "Büyük ırk",
                image: "fotolar/urunler/kopek-mamasi.jpeg",
                description: "Reflex Plus Adult, büyük ırk yetişkin köpekler için kuzu etli ve pirinçli kuru mamadır. 18 kg ambalajdadır. Poşette XOS prebiyotik, Omega 3 ve 6 ile yüzde 82 hayvansal protein ifadesi görünmektedir.",
                features: [
                    "Marka: Reflex Plus",
                    "Çeşit: Adult, Maxi Breeds, Lamb & Rice",
                    "Ağırlık: 18 kg",
                    "Ambalajda görünen ifadeler: XOS prebiyotik, Omega 3 ve 6, %82 hayvansal protein"
                ],
                usage: "Günlük miktar için ambalajdaki besleme tablosunu izleyiniz. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            },
            {
                id: "kus-yemi-vitaminli",
                name: "Vitakraft Menü Premium Muhabbet Kuşu Yemi 1 kg",
                brand: "Vitakraft",
                category: "kus",
                tags: ["kus", "mama"],
                species: "Muhabbet kuşu",
                price: 149,
                discountPrice: 129,
                stock: 45,
                unit: "1 kg",
                badge: "1 kg",
                image: "fotolar/urunler/kus-yemi.jpeg",
                description: "Vitakraft Menü Premium, muhabbet kuşları için hazırlanmış 1 kg yemdir. Ambalajda tam yem, vitamin ve Jod Vital Complex ifadeleri görünmektedir.",
                features: [
                    "Marka: Vitakraft",
                    "Çeşit: Menü Premium",
                    "Ağırlık: 1 kg",
                    "Hayvan türü: Muhabbet kuşu"
                ],
                usage: "Kuşun yaşına ve iştahına göre ambalajdaki önerilen miktarda veriniz. Taze su bulundurunuz. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            },
            {
                id: "kedi-tirmalama-kulesi",
                name: "Çok Katlı Ahşap Sisal Kedi Tırmalama Kulesi",
                category: "oyuncak",
                tags: ["kedi", "oyuncak"],
                price: 820,
                discountPrice: null,
                stock: 4,
                unit: "Adet",
                badge: "Oyuncak",
                image: "https://images.unsplash.com/photo-1545249390-6bdfa286032f?w=800",
                description: "Kedilerin tırmalama ve dinlenme alanı olarak kullanabileceği çok katlı bir kule. Bu kayıt için gerçek ürün ambalajı fotoğrafı henüz eklenmemiştir.",
                features: [
                    "Çok katlı tırmalama kulesi",
                    "İç mekân kullanımı"
                ],
                usage: "Kurulumu düz bir zeminde yapınız. Fiyat eğitim projesi için örnek değerdir.",
                active: false
            },
            {
                id: "aloe-vera-sampuan",
                name: "Aloe Veralı Hassas Deri ve Kaşıntı Giderici Şampuan",
                category: "bakim",
                tags: ["kedi", "kopek", "bakim"],
                price: 320,
                discountPrice: 280,
                stock: 27,
                unit: "500 ml",
                badge: "Bakım",
                image: "https://images.unsplash.com/photo-1583947215259-38e31be8751f?w=800",
                description: "Kedi ve köpekler için bakım şampuanı. Bu kayıt için gerçek ambalaj fotoğrafı henüz eklenmemiştir.",
                features: [
                    "Kedi ve köpek bakım şampuanı",
                    "500 ml örnek birim"
                ],
                usage: "Kullanmadan önce ambalajdaki talimatı izleyiniz. Fiyat eğitim projesi için örnek değerdir.",
                active: false
            },
            {
                id: "gogus-tasmasi",
                name: "Ayarlanabilir Reflektörlü Köpek Göğüs Tasması",
                category: "aksesuar",
                tags: ["kopek", "aksesuar"],
                species: "Köpek",
                color: "Siyah",
                price: 429,
                discountPrice: 379,
                stock: 15,
                unit: "Ayarlanabilir",
                badge: "Siyah",
                image: "fotolar/urunler/tasma.jpeg",
                description: "Günlük yürüyüşlerde kullanılmak üzere tasarlanmış, ayarlanabilir göğüs tasmasıdır. Yumuşak ve hava geçirgen yapısı konforlu kullanım sunarken reflektörlü detayları düşük ışıklı ortamlarda görünürlüğü artırmaya yardımcı olur. Ayarlanabilir kayışları ve tokaları sayesinde köpeğin vücut ölçülerine uygun şekilde kullanılabilir.",
                features: [
                    "Renk: Siyah",
                    "Ayarlanabilir kayış ve toka",
                    "Reflektörlü detay",
                    "Yumuşak ve hava geçirgen yapı"
                ],
                usage: "Tasmanın sıkılığını iki parmak girecek şekilde ayarlayınız. Her kullanımdan önce toka ve dikişleri kontrol ediniz. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            },
            {
                id: "gimcat-malt",
                name: "GimCat Malt-Soft Paste Extra Tüy Yumağı Karşıtı Kedi Macunu 100 g",
                brand: "GimCat",
                category: "takviye",
                tags: ["kedi", "takviye"],
                species: "Kedi",
                price: 199,
                discountPrice: null,
                stock: 32,
                unit: "100 g",
                badge: "100 g",
                image: "fotolar/urunler/malt.jpeg",
                description: "GimCat Malt-Soft Paste Extra, tüy yumağına karşı 100 g kedi macunudur. Tüpte malt, lif, yağ ve beta-glukan görünür. İlave şeker içermediği yazmaktadır.",
                features: [
                    "Marka: GimCat",
                    "Çeşit: Malt-Soft Paste Extra",
                    "Ağırlık: 100 g",
                    "Tüpte görünen içerik: malt, lif, yağ, beta-glukan",
                    "İlave şeker içermez"
                ],
                usage: "Günlük miktar için tüpün üzerindeki öneriyi izleyiniz. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            },
            {
                id: "kopek-kaucuk-oyuncak",
                name: "Doğal Kauçuk Ödül Hazneli Köpek Oyuncağı",
                category: "oyuncak",
                tags: ["kopek", "oyuncak"],
                price: 295,
                discountPrice: 245,
                stock: 22,
                unit: "Adet",
                badge: "Dayanıklı",
                image: "https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=800",
                description: "Köpekler için ödül hazneli kauçuk oyuncak. Bu kayıt için gerçek ürün fotoğrafı henüz eklenmemiştir.",
                features: [
                    "Köpek oyuncağı",
                    "Ödül hazneli kullanım"
                ],
                usage: "Gözetim altında veriniz. Fiyat eğitim projesi için örnek değerdir.",
                active: false
            },
            {
                id: "kus-salincak-seti",
                name: "Doğal Ahşap Kuş Tüneği ve Salıncak Oyun Seti",
                category: "oyuncak",
                tags: ["kus", "oyuncak", "aksesuar"],
                price: 190,
                discountPrice: null,
                stock: 19,
                unit: "3 Parça Set",
                badge: "Doğal Malzeme",
                image: "https://images.unsplash.com/photo-1444464666168-49d633b86797?w=800",
                description: "Kafes içi kullanım için ahşap tünek ve salıncak seti. Bu kayıt için gerçek ürün fotoğrafı henüz eklenmemiştir.",
                features: [
                    "3 parçalık set",
                    "Kafes içi kullanım"
                ],
                usage: "Kafes ölçüsüne uygun şekilde monte ediniz. Fiyat eğitim projesi için örnek değerdir.",
                active: false
            },
            {
                id: "kedi-tasima-cantasi",
                name: "Hava Kanallı Ergonomik Kedi ve Küçük Irk Taşıma Çantası",
                category: "aksesuar",
                tags: ["kedi", "kopek", "aksesuar"],
                price: 680,
                discountPrice: 590,
                stock: 8,
                unit: "Adet",
                badge: "Seyahat Dostu",
                image: "https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=800",
                description: "Kedi ve küçük ırk köpekler için taşıma çantası. Bu kayıt için gerçek ürün fotoğrafı henüz eklenmemiştir.",
                features: [
                    "Taşıma çantası",
                    "Kedi ve küçük ırk köpekler"
                ],
                usage: "Yolculukta çantanın kilitli olduğundan emin olunuz. Fiyat eğitim projesi için örnek değerdir.",
                active: false
            }
        ],

        units: [
            {
                id: "veteriner-klinigi",
                slug: "veteriner",
                name: "Veteriner Kliniği",
                badge: "Sağlık & Cerrahi",
                shortDesc: "Koruyucu hekimlik, aşı takvimi, laboratuvar, dijital röntgen ve cerrahi müdahaleler.",
                description: "Modern tıbbın olanaklarıyla donatılmış Soluna Veteriner Kliniği'nde kedi, köpek ve kanatlı dostlarımızın tanı, tedavi ve koruyucu sağlık süreçleri uzman veteriner hekimlerimiz tarafından yürütülmektedir.",
                price: 550,
                priceUnit: "Muayene Başlangıç",
                image: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=1000",
                features: [
                    "Genel Fiziki Muayene ve Koruyucu Aşı Takvimi",
                    "15 Dakikada Hemogram ve Biyokimya Laboratuvarı",
                    "Dijital Röntgen ve Ultrasonografi Görüntüleme",
                    "Gaz Anestezili Güvenli Cerrahi ve Diş Ünitesi",
                    "7/24 Acil Klinik Müdahale Desteği"
                ],
                bookable: true,
                active: true
            },
            {
                id: "petshop",
                slug: "petshop",
                name: "Petshop",
                badge: "Hekim Onaylı Ürünler",
                shortDesc: "Kedi, köpek ve kuş mamaları, malt macunu ve günlük kullanım tasması.",
                description: "Soluna Petshop reyonunda yalnızca veteriner hekimlerimizin içerik kontrolünden geçmiş, taze saklama koşullarında muhafaza edilen mamalar, vitaminler, oyuncaklar ve günlük bakım ekipmanları sunulur.",
                price: 135,
                priceUnit: "Başlangıç Fiyatları",
                image: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=1000",
                features: [
                    "Royal Canin Kitten, Reflex Plus 18 kg ve Vitakraft 1 kg",
                    "Kedi, Köpek ve Kuşlara Özel Beslenme Danışmanlığı",
                    "GimCat malt macunu ve ayarlanabilir köpek göğüs tasması",
                    "Taşıma Çantaları, Tasmalar ve Hijyen Ürünleri"
                ],
                bookable: false,
                targetLink: "urunler.html",
                active: true
            },
            {
                id: "pet-kuafor",
                slug: "pet-kuafor",
                name: "Pet Kuaför",
                badge: "Anestezisiz Bakım",
                shortDesc: "Sakinleştirici kullanılmadan şefkatli tüy kesimi, ozon banyosu ve hijyenik bakım.",
                description: "Dostlarımızın strese girmeden bakım alabilmesi için kesinlikle anestezi veya sakinleştirici kullanılmadan, hijyenik ekipmanlarla ırka özel tüy kesimi, tarama ve medikal banyo uygulanır.",
                price: 650,
                priceUnit: "Seans Başına",
                image: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=1000",
                features: [
                    "Anestezisiz ve Sabır Odaklı Tüy Kesimi",
                    "Ozon Terapi Banyosu ve Deri Yatıştırıcı Maske",
                    "Kulak İçi, Göz Çevresi ve Pati Hijyen Temizliği",
                    "Güvenli Tırnak Kesimi ve Törpüleme"
                ],
                bookable: true,
                active: true
            },
            {
                id: "hayvan-bakim-hizmetleri",
                slug: "bakim-hizmetleri",
                name: "Hayvan Bakım Hizmetleri",
                badge: "Konaklama & Takip",
                shortDesc: "Kısa süreli bakım pansiyonu, iyileşme dönemi takibi ve davranış danışmanlığı.",
                description: "Operasyon sonrası dinlenme süreci gereken veya ailelerinin şehir dışı programlarında güvenli gözetime ihtiyaç duyan dostlarımız için veteriner kontrolünde günlük bakım ve beslenme desteği sağlanır.",
                price: 480,
                priceUnit: "Günlük Bakım",
                image: "https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=1000",
                features: [
                    "Bireysel Hijyenik Dinlenme Alanları",
                    "Hekim Kontrolünde İlaç ve Diyet Takibi",
                    "Günlük Oyun ve Sosyalleşme Saatleri",
                    "Ailelere Günlük Fotoğraf ve Durum Bilgilendirmesi"
                ],
                bookable: true,
                active: true
            },
            {
                id: "sahiplendirme",
                slug: "sahiplendirme",
                name: "Sahiplendirme",
                badge: "Sevgi & Yeni Yuva",
                shortDesc: "Tedavisi ve aşıları tamamlanan dostlarımız için güvenli yuva bulma ve takip birimi.",
                description: "Soluna Sahiplendirme Merkezi, ticari hayvan satışına karşı durarak sokaktan veya barınaktan kurtarılan canların tüm sağlık kontrollerini tamamlar ve onları bilinçli ailelerle buluşturur.",
                price: 0,
                priceUnit: "Ücretsiz Sahiplendirme",
                image: "fotolar/sahiplendirme.jpeg",
                features: [
                    "Tam Aşı Takvimi ve Parazit Uygulamaları",
                    "Mikroçip Kaydı ve Yasal Devir İşlemleri",
                    "Aile Ön Görüşmesi ve Uyum Danışmanlığı",
                    "İlk Yıl Ücretsiz Kontrol Muayenesi Desteği"
                ],
                bookable: false,
                targetLink: "sahiplendirme.html",
                active: true
            },
            {
                id: "veteriner-saglik-paketi",
                slug: "saglik-paketi",
                name: "Kapsamlı Veteriner Sağlık ve Yıllık Aşı Paketi",
                badge: "Klinik Sağlık Paketi",
                shortDesc: "Yıllık aşı takvimi, parazit koruması, hemogram ve rutin muayene paketi.",
                description: "Dostunuzun yıllık aşı takvimi, iç ve dış parazit uygulamaları, rutin fiziksel muayenesi ve yıllık kan tahlillerini kapsayan kapsamlı koruyucu hekimlik paketidir.",
                price: 1850,
                priceUnit: "Yıllık Program",
                image: "https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=1000",
                features: [
                    "Yıllık Kuduz ve Karma Aşı Uygulamaları",
                    "3 Ayda Bir İç ve Dış Parazit Koruması",
                    "18 Parametreli Tam Kan Sayımı (Hemogram)",
                    "Ağız, Diş, Kulak ve Genel Kardiyolojik Kontrol"
                ],
                bookable: true,
                active: true
            }
        ],

        sliders: [
            {
                id: "slide_1",
                badge: "Klinik Sağlık Paketi",
                title: "Kapsamlı Veteriner Sağlık ve Yıllık Aşı Takvimi",
                description: "Dostunuzun yıllık aşı takvimi, iç ve dış parazit uygulamaları, rutin fiziksel muayenesi ve kan tahlillerini kapsayan koruyucu hekimlik programı.",
                priceText: "₺1.850 / Yıllık Program",
                buttonText: "Paket Detaylarını İncele",
                targetUrl: "hizmet-detay.html?id=veteriner-saglik-paketi",
                image: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=1000",
                order: 1,
                active: true
            },
            {
                id: "slide_2",
                badge: "Yavru Kedi Beslenmesi",
                title: "Royal Canin Kitten Yavru Kedi Maması",
                description: "Ambalajında 12 aya kadar yavru kediler için belirtilen Royal Canin Kitten kuru mama. Örnek fiyattır.",
                priceText: "Örnek fiyat: ₺679",
                buttonText: "Ürünü İncele",
                targetUrl: "urun-detay.html?id=premium-kedi-mamasi",
                image: "fotolar/urunler/kedi-mamasi.jpeg",
                order: 2,
                active: true
            },
            {
                id: "slide_3",
                badge: "Pet Kuaför & Medikal Bakım",
                title: "Anestezisiz ve Şefkatli Pet Bakım Seansı",
                description: "Sakinleştirici veya anestezi uygulanmadan, veteriner gözetiminde tüy kesimi, ozon terapi banyosu, kulak ve tırnak hijyen bakımı.",
                priceText: "₺650 / Seans Başına",
                buttonText: "Hizmet Detayını Gör",
                targetUrl: "hizmet-detay.html?id=pet-kuafor",
                image: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=1000",
                order: 3,
                active: true
            }
        ],

        animals: [
            {
                id: "pet_maya",
                name: "Maya",
                species: "Kedi",
                breed: "Tekir Melezi",
                age: "3 Aylık",
                gender: "Dişi",
                healthStatus: "Sağlıklı, genel muayenesi tamamlandı",
                vaccineStatus: "İç-dış parazit ve ilk karma aşısı yapıldı",
                traits: ["Oyuncu", "Kucak Sever", "Kum Eğitimli"],
                status: "Yuva Arıyor",
                image: "fotolar/maya.jpeg",
                description: "Kum eğitimi tamamlanmış, insanlarla iletişimi çok güçlü, kucakta mırıldanmayı seven sakin ve sevecen yavru kedimiz. Ev ortamına tamamen uyumludur."
            },
            {
                id: "pet_coco",
                name: "Coco",
                species: "Köpek",
                breed: "Golden Melezi",
                age: "5 Aylık",
                gender: "Erkek",
                healthStatus: "Sağlıklı, ortopedik kontrolü temiz",
                vaccineStatus: "Karma ve kuduz aşıları tam, çipli",
                traits: ["Çocuk Dostu", "Enerjik", "Eğitime Açık"],
                status: "Yuva Arıyor",
                image: "https://images.unsplash.com/photo-1552053831-71594a27632d?w=700",
                description: "Çocuklarla ve diğer köpeklerle çok iyi anlaşan, temel itaat komutlarını öğrenmeye başlamış neşeli bir dostumuz. Günlük yürüyüşleri seven bir aile arıyor."
            },
            {
                id: "pet_luna",
                name: "Luna",
                species: "Kedi",
                breed: "Duman Tekir",
                age: "4 Aylık",
                gender: "Dişi",
                healthStatus: "Tamamen iyileşti, klinik kontrolü tamam",
                vaccineStatus: "İç-dış parazit ve karma aşıları yapıldı",
                traits: ["Uysal", "Sessiz", "Ev Yaşamına Uygun"],
                status: "Yuva Arıyor",
                image: "fotolar/beyaz-kedi.jpeg",
                description: "Sokaktan hafif solunum enfeksiyonuyla kurtarıldıktan sonra kliniğimizde tedavisi başarıyla tamamlandı. Sakin yapısıyla apartman yaşamına çok uygundur."
            },
            {
                id: "pet_karamel",
                name: "Karamel",
                species: "Köpek",
                breed: "Terrier Melezi",
                age: "6 Aylık",
                gender: "Erkek",
                healthStatus: "Sağlıklı, mikroçipli",
                vaccineStatus: "Tüm temel aşıları tamamlandı",
                traits: ["Tasma Alışık", "Uyumlu", "Sakin"],
                status: "Yuva Arıyor",
                image: "fotolar/karamel.jpeg",
                description: "Tasmalı yürüyüşe alışık, gereksiz havlama huyu olmayan ve apartman yaşamına rahatlıkla uyum sağlayabilecek çok nazik bir köpek."
            },
            {
                id: "pet_limon",
                name: "Limon",
                species: "Kuş",
                breed: "Muhabbet Kuşu",
                age: "8 Aylık",
                gender: "Erkek",
                healthStatus: "Sağlıklı, tüy yapısı parlak",
                vaccineStatus: "Veteriner parazit kontrolü yapıldı",
                traits: ["Ele Alışkın", "Neşeli", "Ötücü"],
                status: "Yuva Arıyor",
                image: "https://images.unsplash.com/photo-1552728089-57bdde30beb3?w=700",
                description: "İnsan sesine tepki veren, parmağa konmaya alışkın sosyal ve neşeli muhabbet kuşu. Geniş kafes ve günlük ilgi sunabilecek bir aile arıyor."
            }
        ],

        announcements: [
            {
                id: "duyuru_1",
                title: "Bahar Dönemi Ücretsiz Kuduz Aşısı Günleri Başladı",
                summary: "Kliniğimizde bu ay tüm kedi ve köpek dostlarımız için kuduz aşısı ve genel sağlık kontrolü ücretsiz olarak yapılıyor.",
                content: "Soluna ailesi olarak hem evdeki hem de sokaktaki canlarımızın sağlığını korumak için çalışıyoruz. Ay boyunca kliniğimize getirilen tüm kedi ve köpeklerin kuduz aşıları ücretsiz uygulanmakta ve veteriner hekimlerimiz tarafından genel fiziki muayeneleri gerçekleştirilmektedir. Yoğunluk oluşmaması için randevu sayfasından ön kayıt oluşturmanızı rica ederiz.",
                publishDate: "2026-10-14",
                category: "Klinik Kampanyası",
                coverImage: "https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=800",
                pdfFileId: null,
                wordFileId: null,
                extraImageIds: [],
                active: true
            },
            {
                id: "duyuru_2",
                title: "Sokak Canları İçin Kısırlaştırma ve Mikroçip Seferberliği",
                summary: "Sokaktan sahiplendiğiniz ya da mahallenizde baktığınız canların kısırlaştırma operasyonlarında %40 klinik desteği sağlıyoruz.",
                content: "Popülasyon kontrolü ve sokak hayvanlarının refahı için güvenli kısırlaştırma hayati önem taşır. Kliniğimizde uygulanan gaz anestezili operasyonlar ve dijital mikroçip kaydı, sokaktan kurtarılan dostlarımız için %40 klinik desteğiyle sunulmaktadır. Detaylı bilgi için kliniğimizle iletişime geçebilirsiniz.",
                publishDate: "2026-10-10",
                category: "Toplum Sağlığı",
                coverImage: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800",
                pdfFileId: null,
                wordFileId: null,
                extraImageIds: [],
                active: true
            },
            {
                id: "duyuru_3",
                title: "Petshop Reyonunda Güncel Mama ve Aksesuarlar",
                summary: "Royal Canin Kitten, Reflex Plus 18 kg, Vitakraft 1 kg, GimCat malt macunu ve reflektörlü göğüs tasması reyonumuzdadır.",
                content: "Ürün kartlarındaki fiyatlar eğitim projesi için örnek değerlerdir. Her karttaki marka, çeşit ve ağırlık, eklenen ambalaj fotoğrafında görünen bilgilerle eşleştirilmiştir. Ambalaj fotoğrafı olmayan ürünler vitrinde gösterilmez.",
                publishDate: "2026-10-05",
                category: "Petshop Fırsatı",
                coverImage: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=800",
                pdfFileId: null,
                wordFileId: null,
                extraImageIds: [],
                active: true
            },
            {
                id: "duyuru_4",
                title: "Pazar Günü Bahçe Buluşması: Yuva Arayan Canlarla Tanışın",
                summary: "Tedavileri ve aşıları tamamlanan sevimli dostlarımızla kliniğimizin bahçesinde tanışmaya davetlisiniz.",
                content: "Satın almayın, yuva olun! Bu Pazar 13:00 - 17:00 saatleri arasında kliniğimizin açık hava bahçesinde sahiplendirme buluşması düzenliyoruz. Ailenizle gelip dostlarımızla vakit geçirebilir, sahiplenme danışmanlarımızdan bilgi alabilirsiniz.",
                publishDate: "2026-09-28",
                category: "Sahiplendirme",
                coverImage: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800",
                pdfFileId: null,
                wordFileId: null,
                extraImageIds: [],
                active: true
            },
            {
                id: "duyuru_5",
                title: "Mevsim Geçişi Tüy Bakımı ve Pet Kuaför Randevuları Açıldı",
                summary: "Mevsimsel tüy dökülmelerine karşı medikal banyo, ozon terapi ve tırnak kesimi uzman ekip gözetiminde yapılıyor.",
                content: "Dostlarımızın konforunu ön planda tutarak hiçbir sakinleştirici veya anestezi kullanmadan sevgiyle bakım yapıyoruz. Ozon banyosu, kulak temizliği ve hijyenik tüy bakımı için randevu sayfamızdan yerinizi ayırtabilirsiniz.",
                publishDate: "2026-09-20",
                category: "Bakım & Kuaför",
                coverImage: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800",
                pdfFileId: null,
                wordFileId: null,
                extraImageIds: [],
                active: true
            }
        ],

        staff: [
            {
                id: "staff_gulsirin",
                name: "Vet. Hek. Dr. Gülşirin Kurbanova",
                title: "Başhekim & Cerrahi Uzmanı",
                duty: "Veteriner Hekim",
                description: "Yumuşak doku cerrahisi, ortopedi ve acil müdahale süreçlerini yönetmektedir.",
                photo: "fotolar/gulsirin-kurbanova.png",
                unitIds: ["veteriner-klinigi", "veteriner-saglik-paketi"],
                active: true
            },
            {
                id: "staff_nadir",
                name: "Vet. Hek. Nadir Sengu",
                title: "Dahiliye & Koruyucu Hekimlik",
                duty: "Veteriner Hekim",
                description: "Aşı takvimi, parazit kontrolü, iç hastalıkları ve beslenme danışmanlığı alanlarında görev yapmaktadır.",
                photo: "fotolar/nadir-sengu.png",
                unitIds: ["veteriner-klinigi", "veteriner-saglik-paketi"],
                active: true
            },
            {
                id: "staff_selin",
                name: "Selin Yıldız",
                title: "Sahiplendirme & Davranış Danışmanı",
                duty: "Davranış Danışmanı",
                description: "Rehabilitasyon ve aile uyum görüşmelerini yürüterek kalıcı yuvalar kazandırmaktadır.",
                photo: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400",
                unitIds: ["hayvan-bakim-hizmetleri"],
                active: true
            },
            {
                id: "staff_deniz",
                name: "Bakım Uzm. Deniz Eren",
                title: "Pet Kuaför & Bakım",
                duty: "Bakım Uzmanı",
                description: "Anestezisiz tüy bakımı, medikal banyo ve hijyen uygulamalarını yürütmektedir.",
                photo: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=400",
                unitIds: ["pet-kuafor", "hayvan-bakim-hizmetleri"],
                active: true
            }
        ],

        customers: [
            {
                id: "cust_demo_1",
                firstName: "Ahmet",
                lastName: "Yılmaz",
                email: "ahmet@solunavet.com",
                phone: "0532 111 22 33",
                password: "123456",
                addresses: [
                    { id: "addr_1", title: "Ev Adresi", city: "Kocaeli / İzmit", fullAddress: "Yahya Kaptan Mah. Şehitler Cad. No: 18", isDefault: true }
                ],
                createdAt: "2026-09-12T10:00:00Z"
            },
            {
                id: "cust_demo_2",
                firstName: "Zeynep",
                lastName: "Kara",
                email: "zeynep@solunavet.com",
                phone: "0542 333 44 55",
                password: "123456",
                addresses: [
                    { id: "addr_2", title: "Ev Adresi", city: "Kocaeli / İzmit", fullAddress: "Yahya Kaptan Mah. Akasyalar Cad. No: 12", isDefault: true }
                ],
                createdAt: "2026-10-01T14:30:00Z"
            }
        ],

        appointments: [
            {
                id: "rn_1001",
                customerId: "cust_demo_1",
                customerName: "Ahmet Yılmaz",
                phone: "0532 111 22 33",
                petName: "Pamuk",
                petSpecies: "Kedi",
                petAge: "2 Yaşında",
                serviceName: "Veteriner Kliniği - Rutin Aşı & Parazit",
                staffName: "Vet. Hek. Nadir Sengu",
                date: "2026-12-20",
                time: "11:30",
                notes: "Yıllık karma aşı tekrarı",
                status: "Onaylandı",
                createdAt: "2026-10-12T09:15:00Z"
            },
            {
                id: "rn_1002",
                customerId: "cust_demo_1",
                customerName: "Ahmet Yılmaz",
                phone: "0532 111 22 33",
                petName: "Çakıl",
                petSpecies: "Köpek",
                petAge: "1 Yaşında",
                serviceName: "Pet Kuaför & Medikal Banyo",
                staffName: "Bakım Uzm. Deniz Eren",
                date: "2026-12-24",
                time: "14:00",
                notes: "Tırnak ve kulak temizliği dahil",
                status: "Onay bekliyor",
                createdAt: "2026-10-14T11:20:00Z"
            },
            {
                id: "rn_1003",
                customerId: "cust_demo_2",
                customerName: "Zeynep Kara",
                phone: "0542 333 44 55",
                petName: "Tarçın",
                petSpecies: "Kedi",
                petAge: "3 Yaşında",
                serviceName: "Genel Sağlık Muayenesi",
                staffName: "Vet. Hek. Dr. Gülşirin Kurbanova",
                date: "2026-12-18",
                time: "10:00",
                notes: "Genel check-up",
                status: "Tamamlandı",
                createdAt: "2026-10-10T16:00:00Z"
            }
        ],

        orders: [
            {
                id: "SP-4921",
                customerId: "cust_demo_1",
                customerName: "Ahmet Yılmaz",
                phone: "0532 111 22 33",
                address: "Yahya Kaptan Mah. Şehitler Cad. No: 18, İzmit / Kocaeli",
                items: [
                    { productId: "premium-kedi-mamasi", name: "Soluna Selection Tahılsız Somonlu Kedi Maması (10 Kg)", unitPrice: 1080, finalPrice: 940, quantity: 1 }
                ],
                subtotal: 1080,
                discount: 140,
                total: 940,
                status: "Kargoya verildi",
                createdAt: "2026-10-12T14:20:00Z"
            },
            {
                id: "SP-4810",
                customerId: "cust_demo_2",
                customerName: "Zeynep Kara",
                phone: "0542 333 44 55",
                address: "Yahya Kaptan Mah. Akasyalar Cad. No: 12, İzmit / Kocaeli",
                items: [
                    { productId: "aloe-vera-sampuan", name: "Aloe Veralı Hassas Deri ve Kaşıntı Giderici Şampuan", unitPrice: 320, finalPrice: 280, quantity: 1 },
                    { productId: "gogus-tasmasi", name: "Ergonomik Reflektörlü Köpek Göğüs Tasması", unitPrice: 390, finalPrice: 350, quantity: 1 }
                ],
                subtotal: 710,
                discount: 80,
                total: 630,
                status: "Teslim edildi",
                createdAt: "2026-10-08T11:10:00Z"
            }
        ],

        adoptions: [
            {
                id: "BASV-104",
                customerId: "cust_demo_1",
                animalId: "pet_maya",
                animalName: "Maya",
                animalSpecies: "Kedi",
                applicantName: "Ahmet Yılmaz",
                phone: "0532 111 22 33",
                city: "Kocaeli / İzmit",
                experience: "Şu anda da evimde evcil hayvanım var",
                notes: "Pamuk ile arkadaş olmaları için sakin bir yuva hazırladık.",
                status: "Onay bekliyor",
                createdAt: "2026-10-14T09:40:00Z"
            }
        ],

        messages: [
            {
                id: "msg_101",
                name: "Merve Demir",
                email: "merve@example.com",
                phone: "0535 222 33 44",
                type: "Öneri & Tavsiye",
                subject: "Hafta sonu kuaför saatleri hakkında",
                message: "Cumartesi günleri pet kuaför randevu saatlerini 19:00'a kadar uzatabilirseniz çalışanlar için çok faydalı olur.",
                isRead: false,
                status: "Yeni",
                createdAt: "2026-10-13T15:30:00Z"
            }
        ]
    };

    // Başlangıç verilerini yalnızca daha önce kayıt yoksa yükler
    function initSeed() {
        if (localStorage.getItem(KEYS.SETTINGS) === null) setStore(KEYS.SETTINGS, SEED.settings);
        if (localStorage.getItem(KEYS.PAGES) === null) setStore(KEYS.PAGES, SEED.pages);
        if (localStorage.getItem(KEYS.CATEGORIES) === null) setStore(KEYS.CATEGORIES, SEED.categories);
        if (localStorage.getItem(KEYS.PRODUCTS) === null) setStore(KEYS.PRODUCTS, SEED.products);
        if (localStorage.getItem(KEYS.UNITS) === null) setStore(KEYS.UNITS, SEED.units);
        if (localStorage.getItem(KEYS.STAFF) === null) setStore(KEYS.STAFF, SEED.staff);
        if (localStorage.getItem(KEYS.SLIDERS) === null) setStore(KEYS.SLIDERS, SEED.sliders);
        if (localStorage.getItem(KEYS.ANIMALS) === null) setStore(KEYS.ANIMALS, SEED.animals);
        if (localStorage.getItem(KEYS.ANNOUNCEMENTS) === null) setStore(KEYS.ANNOUNCEMENTS, SEED.announcements);
        if (localStorage.getItem(KEYS.CUSTOMERS) === null) setStore(KEYS.CUSTOMERS, SEED.customers);
        if (localStorage.getItem(KEYS.APPOINTMENTS) === null) setStore(KEYS.APPOINTMENTS, SEED.appointments);
        if (localStorage.getItem(KEYS.ORDERS) === null) setStore(KEYS.ORDERS, SEED.orders);
        if (localStorage.getItem(KEYS.ADOPTIONS) === null) setStore(KEYS.ADOPTIONS, SEED.adoptions);
        if (localStorage.getItem(KEYS.MESSAGES) === null) setStore(KEYS.MESSAGES, SEED.messages);
        if (localStorage.getItem(KEYS.CARTS) === null) setStore(KEYS.CARTS, {});
        if (localStorage.getItem(KEYS.FAVORITES) === null) setStore(KEYS.FAVORITES, { cust_demo_1: ["premium-kedi-mamasi"] });
    }

    initSeed();

    return {
        KEYS,
        escapeHtml,
        generateId,
        formatPrice,
        formatDateTr,
        getStore,
        setStore,

        // Kısa erişim metotları
        getSettings: () => getStore(KEYS.SETTINGS, SEED.settings),
        saveSettings: (data) => setStore(KEYS.SETTINGS, data),

        getPages: () => getStore(KEYS.PAGES, SEED.pages),
        savePages: (data) => setStore(KEYS.PAGES, data),

        getCategories: () => getStore(KEYS.CATEGORIES, []),
        saveCategories: (list) => setStore(KEYS.CATEGORIES, list),

        getProducts: () => getStore(KEYS.PRODUCTS, []),
        saveProducts: (list) => setStore(KEYS.PRODUCTS, list),

        getUnits: () => getStore(KEYS.UNITS, []),
        saveUnits: (list) => setStore(KEYS.UNITS, list),

        getStaff: () => getStore(KEYS.STAFF, SEED.staff),
        saveStaff: (list) => setStore(KEYS.STAFF, list),
        resolveAsset,

        getSliders: () => getStore(KEYS.SLIDERS, []).sort((a, b) => (a.order || 0) - (b.order || 0)),
        saveSliders: (list) => setStore(KEYS.SLIDERS, list),

        getAnimals: () => getStore(KEYS.ANIMALS, []),
        saveAnimals: (list) => setStore(KEYS.ANIMALS, list),

        getAnnouncements: () => getStore(KEYS.ANNOUNCEMENTS, []).sort((a, b) => new Date(b.publishDate) - new Date(a.publishDate)),
        saveAnnouncements: (list) => setStore(KEYS.ANNOUNCEMENTS, list),

        getCustomers: () => getStore(KEYS.CUSTOMERS, []),
        saveCustomers: (list) => setStore(KEYS.CUSTOMERS, list),

        getAppointments: () => getStore(KEYS.APPOINTMENTS, []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        saveAppointments: (list) => setStore(KEYS.APPOINTMENTS, list),

        getOrders: () => getStore(KEYS.ORDERS, []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        saveOrders: (list) => setStore(KEYS.ORDERS, list),

        getAdoptions: () => getStore(KEYS.ADOPTIONS, []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        saveAdoptions: (list) => setStore(KEYS.ADOPTIONS, list),

        getMessages: () => getStore(KEYS.MESSAGES, []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)),
        saveMessages: (list) => setStore(KEYS.MESSAGES, list),

        getAllCarts: () => getStore(KEYS.CARTS, {}),
        saveAllCarts: (obj) => setStore(KEYS.CARTS, obj),

        getAllFavorites: () => getStore(KEYS.FAVORITES, {}),
        saveAllFavorites: (obj) => setStore(KEYS.FAVORITES, obj)
    };
})();

/* ==========================================================
   INDEXEDDB DOSYA DEPOLAMA (PDF, WORD VE EK GÖRSELLER)
   ========================================================== */
const SolunaFiles = (function () {
    const DB_NAME = "SolunaFilesDB";
    const DB_VERSION = 1;
    const STORE_NAME = "files";

    function openDB() {
        return new Promise((resolve, reject) => {
            if (!window.indexedDB) {
                reject(new Error("Tarayıcı IndexedDB desteklemiyor."));
                return;
            }
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = function (e) {
                const db = e.target.result;
                if (!db.objectStoreNames.contains(STORE_NAME)) {
                    db.createObjectStore(STORE_NAME, { keyPath: "id" });
                }
            };
            req.onsuccess = (e) => resolve(e.target.result);
            req.onerror = (e) => reject(e.target.error);
        });
    }

    async function saveFile(file) {
        const db = await openDB();
        const id = SolunaDB.generateId("file");
        const record = {
            id: id,
            name: file.name,
            mimeType: file.type || "application/octet-stream",
            size: file.size,
            blob: file,
            createdAt: new Date().toISOString()
        };
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readwrite");
            tx.objectStore(STORE_NAME).put(record);
            tx.oncomplete = () => resolve(record);
            tx.onerror = (e) => reject(e.target.error);
        });
    }

    async function getFile(id) {
        if (!id) return null;
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readonly");
            const req = tx.objectStore(STORE_NAME).get(id);
            req.onsuccess = () => resolve(req.result || null);
            req.onerror = (e) => reject(e.target.error);
        });
    }

    async function deleteFile(id) {
        if (!id) return;
        const db = await openDB();
        return new Promise((resolve, reject) => {
            const tx = db.transaction(STORE_NAME, "readwrite");
            tx.objectStore(STORE_NAME).delete(id);
            tx.oncomplete = () => resolve();
            tx.onerror = (e) => reject(e.target.error);
        });
    }

    function formatSize(bytes) {
        if (!bytes) return "0 KB";
        if (bytes < 1024) return bytes + " B";
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
        return (bytes / (1024 * 1024)).toFixed(2) + " MB";
    }

    return { saveFile, getFile, deleteFile, formatSize };
})();

/* Eski kayıtları bir kez günceller. Yönetici değişikliklerini her yenilemede geri almaz. */
(function migrateStoredData() {
    const FLAG = "soluna_migration_v6";
    const token = "Dr.Gülşirin Kurbanova ";

    function repair(value) {
        if (Array.isArray(value)) return value.map(repair);
        if (value && typeof value === "object") {
            const next = {};
            Object.keys(value).forEach(function (key) {
                next[key.split(token).join("dr")] = repair(value[key]);
            });
            return next;
        }
        if (typeof value === "string" && value.indexOf(token) !== -1) {
            return value.split(token).join("dr");
        }
        return value;
    }

    const pairs = [
        [SolunaDB.KEYS.SETTINGS, SolunaDB.saveSettings],
        [SolunaDB.KEYS.PAGES, SolunaDB.savePages],
        [SolunaDB.KEYS.CATEGORIES, SolunaDB.saveCategories],
        [SolunaDB.KEYS.PRODUCTS, SolunaDB.saveProducts],
        [SolunaDB.KEYS.UNITS, SolunaDB.saveUnits],
        [SolunaDB.KEYS.SLIDERS, SolunaDB.saveSliders],
        [SolunaDB.KEYS.ANIMALS, SolunaDB.saveAnimals],
        [SolunaDB.KEYS.ANNOUNCEMENTS, SolunaDB.saveAnnouncements],
        [SolunaDB.KEYS.CUSTOMERS, SolunaDB.saveCustomers],
        [SolunaDB.KEYS.APPOINTMENTS, SolunaDB.saveAppointments],
        [SolunaDB.KEYS.ORDERS, SolunaDB.saveOrders],
        [SolunaDB.KEYS.ADOPTIONS, SolunaDB.saveAdoptions],
        [SolunaDB.KEYS.MESSAGES, SolunaDB.saveMessages],
        [SolunaDB.KEYS.STAFF, SolunaDB.saveStaff]
    ];

    pairs.forEach(function (pair) {
        const raw = localStorage.getItem(pair[0]);
        if (!raw || raw.indexOf(token) === -1) return;
        try {
            pair[1](repair(JSON.parse(raw)));
        } catch (err) {
            console.error("Kayıt onarımı başarısız:", pair[0], err);
        }
    });

    const productFlag = "soluna_product_catalog_v1";

    if (localStorage.getItem(productFlag) !== "done") {
        const catalog = {
            "premium-kedi-mamasi": {
                name: "Royal Canin Kitten Yavru Kedi Maması",
                brand: "Royal Canin",
                category: "kedi",
                species: "Kedi",
                ageGroup: "4–12 aylık yavru kediler",
                unit: "Kuru mama",
                badge: "Yavru",
                image: "fotolar/urunler/kedi-mamasi.jpeg",
                description: "Yavru kedilerin büyüme ve gelişme dönemindeki beslenme ihtiyaçlarına yönelik hazırlanmış kuru kedi mamasıdır. Bağışıklık sistemini, sindirim sağlığını ve sağlıklı gelişimi desteklemeye yönelik formüle edilmiştir.",
                features: ["Marka: Royal Canin", "Yaş grubu: 4–12 aylık yavru kediler", "Kuru mama"],
                usage: "Günlük miktar için ambalajdaki besleme tablosunu izleyiniz. Temiz su her zaman erişilebilir olmalıdır. Fiyat eğitim projesi için örnek değerdir."
            },
            "royal-canin-kopek": {
                name: "Reflex Plus Maxi Kuzu Etli ve Pirinçli Yetişkin Köpek Maması 18 kg",
                brand: "Reflex Plus",
                category: "kopek",
                species: "Köpek",
                ageGroup: "Yetişkin",
                size: "Büyük ırk",
                unit: "18 kg",
                badge: "Büyük ırk",
                image: "fotolar/urunler/kopek-mamasi.jpeg",
                description: "Büyük ırk yetişkin köpeklerin günlük beslenme ihtiyaçlarına yönelik hazırlanmış kuzu etli ve pirinçli kuru köpek mamasıdır. İçeriğindeki prebiyotikler ile Omega 3 ve Omega 6 yağ asitleri dengeli beslenmeyi destekler.",
                features: ["Marka: Reflex Plus", "Ağırlık: 18 kg", "Lezzet: Kuzu eti ve pirinç", "Yaş grubu: Yetişkin", "Irk boyutu: Büyük ırk"],
                usage: "Günlük miktar için ambalajdaki besleme tablosunu izleyiniz. Fiyat eğitim projesi için örnek değerdir."
            },
            "kus-yemi-vitaminli": {
                name: "Vitakraft Menü Premium Muhabbet Kuşu Yemi 1 kg",
                brand: "Vitakraft",
                category: "kus",
                species: "Muhabbet kuşu",
                unit: "1 kg",
                badge: "1 kg",
                image: "fotolar/urunler/kus-yemi.jpeg",
                description: "Muhabbet kuşlarının günlük beslenmesine yönelik hazırlanmış tahıl ve tohum karışımıdır. Vitamin ve mineral içeriğiyle dengeli beslenmeyi destekler.",
                features: ["Marka: Vitakraft", "Ağırlık: 1 kg", "Hayvan türü: Muhabbet kuşu", "Tahıl ve tohum karışımı"],
                usage: "Kuşun yaşına ve iştahına göre ambalajdaki önerilen miktarda veriniz. Taze su bulundurunuz. Fiyat eğitim projesi için örnek değerdir."
            },
            "gogus-tasmasi": {
                name: "Ayarlanabilir Reflektörlü Köpek Göğüs Tasması",
                category: "aksesuar",
                species: "Köpek",
                color: "Siyah",
                unit: "Ayarlanabilir",
                badge: "Siyah",
                image: "fotolar/urunler/tasma.jpeg",
                description: "Günlük yürüyüşlerde kullanılmak üzere tasarlanmış, ayarlanabilir göğüs tasmasıdır. Yumuşak ve hava geçirgen yapısı konforlu kullanım sunarken reflektörlü detayları düşük ışıklı ortamlarda görünürlüğü artırmaya yardımcı olur. Ayarlanabilir kayışları ve tokaları sayesinde köpeğin vücut ölçülerine uygun şekilde kullanılabilir.",
                features: ["Renk: Siyah", "Ayarlanabilir kayış ve toka", "Reflektörlü detay", "Yumuşak ve hava geçirgen yapı"],
                usage: "Tasmanın sıkılığını iki parmak girecek şekilde ayarlayınız. Her kullanımdan önce toka ve dikişleri kontrol ediniz. Fiyat eğitim projesi için örnek değerdir."
            },
            "gimcat-malt": {
                name: "GimCat Malt-Soft Paste Extra Tüy Yumağı Karşıtı Kedi Macunu 100 g",
                brand: "GimCat",
                category: "takviye",
                species: "Kedi",
                unit: "100 g",
                badge: "100 g",
                image: "fotolar/urunler/malt.jpeg",
                description: "Kedilerin tüylerini temizlerken yuttukları tüylerin sindirim sisteminden doğal yollarla atılmasını desteklemeye yönelik geliştirilmiş malt macunudur. Malt, lif ve yağ içeren formülü tüy yumağı oluşumunun azaltılmasına yardımcı olur. İlave şeker içermez.",
                features: ["Marka: GimCat", "Ağırlık: 100 g", "Malt, lif ve yağ içerir", "İlave şeker içermez"],
                usage: "Günlük miktar için tüpün üzerindeki öneriyi izleyiniz. Fiyat eğitim projesi için örnek değerdir."
            }
        };

        const products = SolunaDB.getProducts();
        products.forEach(function (product) {
            const next = catalog[product.id];
            if (!next) return;
            Object.keys(next).forEach(function (key) {
                product[key] = next[key];
            });
        });

        const swing = products.find(function (product) { return product.id === "kus-salincak-seti"; });
        if (swing) swing.category = "oyuncak";
        SolunaDB.saveProducts(products);

        const categories = SolunaDB.getCategories();
        const names = {
            kedi: "Kedi Mamaları",
            kopek: "Köpek Mamaları",
            kus: "Kuş Yemleri",
            aksesuar: "Tasma ve Aksesuarlar"
        };
        categories.forEach(function (category) {
            if (names[category.id]) category.name = names[category.id];
        });
        if (!categories.some(function (category) { return category.id === "takviye"; })) {
            categories.push({
                id: "takviye",
                name: "Vitamin ve Besin Takviyeleri",
                description: "Kedi ve köpekler için malt macunu ve besin takviyeleri.",
                image: "fotolar/urunler/malt.jpeg",
                active: true
            });
        }
        SolunaDB.saveCategories(categories);

        const sliders = SolunaDB.getSliders();
        const kittenSlide = sliders.find(function (slide) { return slide.id === "slide_2"; });
        if (kittenSlide) {
            kittenSlide.badge = "Yavru Kedi Beslenmesi";
            kittenSlide.title = "Royal Canin Kitten Yavru Kedi Maması";
            kittenSlide.description = "4–12 aylık yavru kedilerin büyüme dönemine yönelik kuru mama. Örnek satış fiyatıdır.";
            kittenSlide.priceText = "Örnek fiyat: ₺940";
            kittenSlide.buttonText = "Ürünü İncele";
            kittenSlide.targetUrl = "urun-detay.html?id=premium-kedi-mamasi";
            kittenSlide.image = "fotolar/urunler/kedi-mamasi.jpeg";
        }
        SolunaDB.saveSliders(sliders);
        localStorage.setItem(productFlag, "done");
    }

    const productFlagV2 = "soluna_product_catalog_v2";

    if (localStorage.getItem(productFlagV2) !== "done") {
        const corrected = {
            "premium-kedi-mamasi": {
                name: "Royal Canin Kitten Yavru Kedi Maması",
                brand: "Royal Canin",
                category: "kedi",
                species: "Kedi",
                ageGroup: "12 aya kadar",
                price: 749,
                discountPrice: 679,
                unit: "Kuru mama",
                badge: "Yavru",
                image: "fotolar/urunler/kedi-mamasi.jpeg",
                description: "Royal Canin Kitten, ambalajında 12 aya kadar yavru kediler için belirtildiği kuru mamadır. Poşette bağışıklık sistemi ve beyin gelişimi ifadeleri yer alır. Ambalajın görünen yüzünde kilogram bilgisi yoktur.",
                features: ["Marka: Royal Canin", "Çeşit: Kitten", "Yaş grubu: 12 aya kadar", "Kuru mama"],
                usage: "Günlük miktar için ambalajdaki besleme tablosunu izleyiniz. Temiz su her zaman erişilebilir olmalıdır. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            },
            "royal-canin-kopek": {
                name: "Reflex Plus Maxi Kuzu Etli ve Pirinçli Yetişkin Köpek Maması 18 kg",
                brand: "Reflex Plus",
                category: "kopek",
                species: "Köpek",
                ageGroup: "Yetişkin",
                size: "Büyük ırk",
                price: 1890,
                discountPrice: 1690,
                unit: "18 kg",
                badge: "Büyük ırk",
                image: "fotolar/urunler/kopek-mamasi.jpeg",
                description: "Reflex Plus Adult, büyük ırk yetişkin köpekler için kuzu etli ve pirinçli kuru mamadır. 18 kg ambalajdadır. Poşette XOS prebiyotik, Omega 3 ve 6 ile yüzde 82 hayvansal protein ifadesi görünmektedir.",
                features: ["Marka: Reflex Plus", "Çeşit: Adult, Maxi Breeds, Lamb & Rice", "Ağırlık: 18 kg", "Ambalajda görünen ifadeler: XOS prebiyotik, Omega 3 ve 6, %82 hayvansal protein"],
                usage: "Günlük miktar için ambalajdaki besleme tablosunu izleyiniz. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            },
            "kus-yemi-vitaminli": {
                name: "Vitakraft Menü Premium Muhabbet Kuşu Yemi 1 kg",
                brand: "Vitakraft",
                category: "kus",
                species: "Muhabbet kuşu",
                price: 149,
                discountPrice: 129,
                unit: "1 kg",
                badge: "1 kg",
                image: "fotolar/urunler/kus-yemi.jpeg",
                description: "Vitakraft Menü Premium, muhabbet kuşları için hazırlanmış 1 kg yemdir. Ambalajda tam yem, vitamin ve Jod Vital Complex ifadeleri görünmektedir.",
                features: ["Marka: Vitakraft", "Çeşit: Menü Premium", "Ağırlık: 1 kg", "Hayvan türü: Muhabbet kuşu"],
                usage: "Kuşun yaşına ve iştahına göre ambalajdaki önerilen miktarda veriniz. Taze su bulundurunuz. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            },
            "gogus-tasmasi": {
                name: "Ayarlanabilir Reflektörlü Köpek Göğüs Tasması",
                category: "aksesuar",
                species: "Köpek",
                color: "Siyah",
                price: 429,
                discountPrice: 379,
                unit: "Ayarlanabilir",
                badge: "Siyah",
                image: "fotolar/urunler/tasma.jpeg",
                description: "Günlük yürüyüşlerde kullanılmak üzere tasarlanmış, ayarlanabilir göğüs tasmasıdır. Yumuşak ve hava geçirgen yapısı konforlu kullanım sunarken reflektörlü detayları düşük ışıklı ortamlarda görünürlüğü artırmaya yardımcı olur. Ayarlanabilir kayışları ve tokaları sayesinde köpeğin vücut ölçülerine uygun şekilde kullanılabilir.",
                features: ["Renk: Siyah", "Ayarlanabilir kayış ve toka", "Reflektörlü detay", "Yumuşak ve hava geçirgen yapı"],
                usage: "Tasmanın sıkılığını iki parmak girecek şekilde ayarlayınız. Her kullanımdan önce toka ve dikişleri kontrol ediniz. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            },
            "gimcat-malt": {
                name: "GimCat Malt-Soft Paste Extra Tüy Yumağı Karşıtı Kedi Macunu 100 g",
                brand: "GimCat",
                category: "takviye",
                species: "Kedi",
                price: 199,
                discountPrice: null,
                unit: "100 g",
                badge: "100 g",
                image: "fotolar/urunler/malt.jpeg",
                description: "GimCat Malt-Soft Paste Extra, tüy yumağına karşı 100 g kedi macunudur. Tüpte malt, lif, yağ ve beta-glukan görünür. İlave şeker içermediği yazmaktadır.",
                features: ["Marka: GimCat", "Çeşit: Malt-Soft Paste Extra", "Ağırlık: 100 g", "Tüpte görünen içerik: malt, lif, yağ, beta-glukan", "İlave şeker içermez"],
                usage: "Günlük miktar için tüpün üzerindeki öneriyi izleyiniz. Fiyat eğitim projesi için örnek değerdir.",
                active: true
            }
        };

        const storedProducts = SolunaDB.getProducts();
        storedProducts.forEach(function (product) {
            if (corrected[product.id]) {
                Object.keys(corrected[product.id]).forEach(function (key) {
                    product[key] = corrected[product.id][key];
                });
            }
            if (["kedi-tirmalama-kulesi", "aloe-vera-sampuan", "kopek-kaucuk-oyuncak", "kus-salincak-seti", "kedi-tasima-cantasi"].indexOf(product.id) !== -1) {
                product.active = false;
            }
        });
        SolunaDB.saveProducts(storedProducts);

        const storedSliders = SolunaDB.getSliders();
        const storedKittenSlide = storedSliders.find(function (slide) { return slide.id === "slide_2"; });
        if (storedKittenSlide) {
            storedKittenSlide.badge = "Yavru Kedi Beslenmesi";
            storedKittenSlide.title = "Royal Canin Kitten Yavru Kedi Maması";
            storedKittenSlide.description = "Ambalajında 12 aya kadar yavru kediler için belirtilen Royal Canin Kitten kuru mama. Örnek fiyattır.";
            storedKittenSlide.priceText = "Örnek fiyat: ₺679";
            storedKittenSlide.buttonText = "Ürünü İncele";
            storedKittenSlide.targetUrl = "urun-detay.html?id=premium-kedi-mamasi";
            storedKittenSlide.image = "fotolar/urunler/kedi-mamasi.jpeg";
            storedKittenSlide.active = true;
        }
        SolunaDB.saveSliders(storedSliders);

        const storedUnits = SolunaDB.getUnits();
        const petshopUnit = storedUnits.find(function (unit) { return unit.id === "petshop"; });
        if (petshopUnit && Array.isArray(petshopUnit.features) && petshopUnit.features.indexOf("Tahılsız, Hipoalerjenik ve Veteriner Diyet Mamaları") !== -1) {
            petshopUnit.shortDesc = "Kedi, köpek ve kuş mamaları, malt macunu ve günlük kullanım tasması.";
            petshopUnit.features = petshopUnit.features.map(function (feature) {
                if (feature === "Tahılsız, Hipoalerjenik ve Veteriner Diyet Mamaları") return "Royal Canin Kitten, Reflex Plus 18 kg ve Vitakraft 1 kg";
                if (feature === "Doğal Kauçuk ve Sisal Güvenli Oyuncaklar") return "GimCat malt macunu ve ayarlanabilir köpek göğüs tasması";
                return feature;
            });
        }
        SolunaDB.saveUnits(storedUnits);

        const storedAnnouncements = SolunaDB.getAnnouncements();
        const grainFreeNotice = storedAnnouncements.find(function (item) { return item.id === "duyuru_3" && item.title === "Petshop'ta Bu Hafta: Seçili Tahılsız Mamalarda İndirim Günleri"; });
        if (grainFreeNotice) {
            grainFreeNotice.title = "Petshop Reyonunda Güncel Mama ve Aksesuarlar";
            grainFreeNotice.summary = "Royal Canin Kitten, Reflex Plus 18 kg, Vitakraft 1 kg, GimCat malt macunu ve reflektörlü göğüs tasması reyonumuzdadır.";
            grainFreeNotice.content = "Ürün kartlarındaki fiyatlar eğitim projesi için örnek değerlerdir. Her karttaki marka, çeşit ve ağırlık, eklenen ambalaj fotoğrafında görünen bilgilerle eşleştirilmiştir. Ambalaj fotoğrafı olmayan ürünler vitrinde gösterilmez.";
        }
        SolunaDB.saveAnnouncements(storedAnnouncements);
        localStorage.setItem(productFlagV2, "done");
    }

    const adoptionIntroFlag = "soluna_adoption_intro_v1";

    if (localStorage.getItem(adoptionIntroFlag) !== "done") {
        const units = SolunaDB.getUnits();
        let unitChanged = false;

        units.forEach(function (unit) {
            if (unit.id === "sahiplendirme" && /unsplash|photo-1548199973|photo-158730|photo-158351/.test(unit.image || "")) {
                unit.image = "fotolar/sahiplendirme.jpeg";
                unitChanged = true;
            }
        });

        if (unitChanged) SolunaDB.saveUnits(units);
        localStorage.setItem(adoptionIntroFlag, "done");
    }

    const karamelFlag = "soluna_karamel_photo_v1";

    if (localStorage.getItem(karamelFlag) !== "done") {
        const currentAnimals = SolunaDB.getAnimals();
        let karamelChanged = false;

        currentAnimals.forEach(function (animal) {
            if (animal.id === "pet_karamel" && animal.image !== "fotolar/karamel.jpeg") {
                animal.image = "fotolar/karamel.jpeg";
                karamelChanged = true;
            }
        });

        if (karamelChanged) SolunaDB.saveAnimals(currentAnimals);
        localStorage.setItem(karamelFlag, "done");
    }

    if (localStorage.getItem(FLAG) === "done") return;

    const settings = SolunaDB.getSettings();
    const clinicText = [settings.address, settings.phone, settings.email].join(" ");
    const oldClinic = /Atatürk Bulvarı|Çankaya, Ankara|312\) 444|iletisim@solunavet\.com/.test(clinicText);

    if (oldClinic) {
        settings.address = "Kocaeli Üniversitesi, Umuttepe Yerleşkesi, 41001 İzmit/Kocaeli";
        settings.phone = "+90 (500) 000 00 00";
        settings.emergencyPhone = "+90 (511) 111 11 11";
        settings.email = "soluna@gmail.com";
        settings.hours = "Veteriner Kliniği: 7/24 Açık | Petshop ve Kuaför: 08.30–20.00";
        settings.mapsEmbedUrl = "https://maps.google.com/maps?q=Kocaeli%20Universitesi%20Umuttepe%20Yerleskesi&t=&z=15&ie=UTF8&iwloc=&output=embed";
        settings.isDemoAddress = true;
    }

    if (!settings.designerFaculty) settings.designerFaculty = "Teknoloji Fakültesi";
    if (!settings.designerClass) settings.designerClass = "3. Sınıf";
    SolunaDB.saveSettings(settings);

    const animals = SolunaDB.getAnimals();
    let animalsChanged = false;
    animals.forEach(function (animal) {
        if (animal.id === "pet_maya" && (!animal.image || /unsplash|maya\.jpeg\.jpeg/.test(animal.image))) {
            animal.image = "fotolar/maya.jpeg";
            animal.breed = animal.breed || "Tekir Melezi";
            animal.description = "Kum eğitimi tamamlanmış, insanlarla iletişimi çok güçlü, kucakta mırıldanmayı seven sakin ve sevecen yavru kedimiz. Ev ortamına tamamen uyumludur.";
            animalsChanged = true;
        }
        if (animal.id === "pet_luna" && (!animal.image || /unsplash|beyaz-kedi\.jpeg\.jpeg/.test(animal.image))) {
            animal.image = "fotolar/beyaz-kedi.jpeg";
            animalsChanged = true;
        }
    });
    if (animalsChanged) SolunaDB.saveAnimals(animals);

    const appointments = SolunaDB.getAppointments();
    let appointmentsChanged = false;
    appointments.forEach(function (item) {
        if (!item.staffName) return;
        const next = item.staffName
            .replace(/Can Aksoy/g, "Nadir Sengu")
            .replace(/dr\.Gülşirin Kurbanova/g, "Dr. Gülşirin Kurbanova")
            .replace(/Kurbanova \.Gülşirin Kurbanova/g, "Kurbanova");
        if (next !== item.staffName) {
            item.staffName = next;
            appointmentsChanged = true;
        }
    });
    if (appointmentsChanged) SolunaDB.saveAppointments(appointments);

    const staff = SolunaDB.getStaff();
    let staffChanged = false;
    staff.forEach(function (person) {
        if (person.name && person.name.indexOf("Can Aksoy") !== -1) {
            person.name = "Vet. Hek. Nadir Sengu";
            person.title = "Dahiliye & Koruyucu Hekimlik";
            person.description = "Aşı takvimi, parazit kontrolü, iç hastalıkları ve beslenme danışmanlığı alanlarında görev yapmaktadır.";
            person.photo = "fotolar/nadir-sengu.png";
            staffChanged = true;
        }
    });
    if (staffChanged) SolunaDB.saveStaff(staff);

    localStorage.setItem(FLAG, "done");
})();
