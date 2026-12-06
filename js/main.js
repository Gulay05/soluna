/* ==========================================================
   SOLUNA - VETERİNER KLİNİĞİ, PETSHOP VE SAHİPLENDİRME MERKEZİ
   Etkileşim ve Veri Kodları (Pawprint Temelli)
   ========================================================== */

// 1. GÜNCEL DUYURULAR VE ETKİNLİKLER VERİSİ
const duyurularData = [
    {
        id: 1,
        baslik: "Bahar Dönemi Ücretsiz Kuduz Aşısı Günleri Başladı",
        tarih: "14 Ekim 2026",
        kategori: "Klinik Kampanyası",
        ozet: "Kliniğimizde bu ay tüm kedi ve köpek dostlarımız için kuduz aşısı ve genel sağlık kontrolü ücretsiz olarak yapılıyor.",
        detay: "Soluna ailesi olarak sokaktaki ve evdeki canlarımızın sağlığı için çalışıyoruz. 15 - 30 Ekim tarihleri arasında kliniğimize getirdiğiniz can dostlarımızın kuduz aşıları ücretsiz uygulanacak ve veteriner hekimlerimiz tarafından genel sağlık taraması yapılacaktır. Yoğunluk oluşmaması için lütfen gelmeden önce randevu alınız.",
        gorsel: "https://images.unsplash.com/photo-1628009368231-7bb7cfcb0def?w=800"
    },
    {
        id: 2,
        baslik: "Sokak Canları İçin Kısırlaştırma ve Çip Seferberliği",
        tarih: "10 Ekim 2026",
        kategori: "Sosyal Sorumluluk",
        ozet: "Sokaktan sahiplendiğiniz ya da mahallenizde baktığınız canların kısırlaştırma operasyonlarında %40 klinik desteği sağlıyoruz.",
        detay: "Popülasyon kontrolü ve sokak hayvanlarının refahı için kısırlaştırma hayati önem taşır. Kliniğimizde uygulanan gaz anestezili güvenli operasyonlar ve dijital mikroçip uygulaması, sokaktan kurtarılan dostlarımız için özel indirimle sunulmaktadır. Randevu için iletişim sayfamızdan bize ulaşabilirsiniz.",
        gorsel: "https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=800"
    },
    {
        id: 3,
        baslik: "Petshop'ta Bu Hafta: Seçili Tahılsız Mamalarda 3 Al 2 Öde",
        tarih: "05 Ekim 2026",
        kategori: "Petshop Fırsatı",
        ozet: "Dostunuzun bağışıklığını güçlendiren veteriner onaylı kuru ve yaş mamalarda haftalık kampanya başladı.",
        detay: "Soluna Petshop reyonumuzda hekimlerimizin bizzat inceleyip onayladığı tahılsız kedi ve köpek mamalarında haftaya özel kampanya! Seçili markalarda 3 paket mama alımında 1 paketi kliniğimiz hediye ediyor. Stoklarla sınırlıdır.",
        gorsel: "https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=800"
    },
    {
        id: 4,
        baslik: "Pazar Günü Bahçe Buluşması: Yuva Arayan Canlarla Tanışın",
        tarih: "28 Eylül 2026",
        kategori: "Sahiplendirme",
        ozet: "Tedavileri ve aşıları tamamlanan 12 sevimli dostumuzla kliniğimizin bahçesinde tanışmaya davetlisiniz.",
        detay: "Satın almayın, yuva olun! Bu Pazar saat 13:00 - 17:00 arasında kliniğimizin açık hava bahçesinde sıcak bir buluşma düzenliyoruz. Ailenizle birlikte gelip minik dostlarımızla vakit geçirebilir, sahiplenme süreci hakkında danışmanlarımızla sohbet edebilirsiniz.",
        gorsel: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800"
    },
    {
        id: 5,
        baslik: "Mevsim Geçişi Tüy Bakımı ve Pet Kuaför Randevuları Açıldı",
        tarih: "20 Eylül 2026",
        kategori: "Bakım & Kuaför",
        ozet: "Mevsimsel tüy dökülmelerine karşı medikal banyo, tüy bakımı ve tırnak kesimi uzman hekim gözetiminde yapılıyor.",
        detay: "Dostlarımızın konforunu ön planda tutarak, hiçbir sakinleştirici veya anestezi kullanmadan sevgiyle bakım yapıyoruz. Ozon banyosu, kulak temizliği ve hijyenik tüy bakımı için haftalık randevularınızı hemen oluşturabilirsiniz.",
        gorsel: "https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800"
    }
];

// 2. DUYURU AYRINTI MODALI
function openDuyuruModal(id) {
    const item = duyurularData.find(d => d.id === Number(id));
    if (!item) return;

    const modalTitle = document.getElementById("duyuruModalLabel");
    const modalCategory = document.getElementById("duyuruModalCategory");
    const modalDate = document.getElementById("duyuruModalDate");
    const modalImage = document.getElementById("duyuruModalImg");
    const modalText = document.getElementById("duyuruModalBody");

    if (modalTitle) modalTitle.textContent = item.baslik;
    if (modalCategory) modalCategory.textContent = item.kategori;
    if (modalDate) modalDate.textContent = item.tarih;
    if (modalImage) modalImage.src = item.gorsel;
    if (modalText) modalText.textContent = item.detay;

    const modalEl = document.getElementById('duyuruModal');
    if (modalEl && window.bootstrap) {
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
    }
}

// 3. SAHİPLENME FORMU MODALI
function openAdoptionModal(petName, petType) {
    const targetPetName = document.getElementById("modalTargetPetName");
    const petInput = document.getElementById("adoptionPetInput");
    
    if (targetPetName) targetPetName.textContent = `${petName} (${petType})`;
    if (petInput) petInput.value = petName;

    const modalEl = document.getElementById("adoptionModal");
    if (modalEl && window.bootstrap) {
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        modal.show();
    }
}

// Sahiplenme Ön Başvuru Gönderimi
function submitAdoptionForm(e) {
    if (e) e.preventDefault();
    const name = document.getElementById("adoptApplicantName")?.value || "Değerli Hayvansever";
    const pet = document.getElementById("adoptionPetInput")?.value || "Dostumuz";
    
    alert(`Teşekkür ederiz Sayın ${name}!\n\n${pet} için yuva açma başvurunuz bize ulaştı. Sahiplendirme ekibimiz en kısa sürede sizinle iletişime geçecek ve tanışma randevusu planlayacaktır.`);
    
    const modalEl = document.getElementById("adoptionModal");
    if (modalEl && window.bootstrap) {
        const modal = bootstrap.Modal.getInstance(modalEl);
        if (modal) modal.hide();
    }
    const form = document.getElementById("adoptionApplicationForm");
    if (form) form.reset();
}

// 4. İLETİŞİM / ŞİKAYET VE ÖNERİ FORMU
function handleContactForm(e) {
    if (e) e.preventDefault();
    const form = e.target;
    const name = form.querySelector('[name="adSoyad"]')?.value || "Ziyaretçimiz";
    const konu = form.querySelector('[name="konu"]')?.value || "Geri Bildirim";

    const alertBox = document.getElementById("contactAlert");
    if (alertBox) {
        alertBox.className = "alert alert-success mt-4 p-3 d-flex align-items-center gap-3 rounded-3";
        alertBox.innerHTML = `
            <i class="bi bi-check-circle-fill fs-3 text-success flex-shrink-0"></i>
            <div>
                <h6 class="fw-bold mb-1">Mesajınız Alındı!</h6>
                <p class="mb-0 small text-secondary">
                    Sayın <strong>${name}</strong>, "<em>${konu}</em>" başlıklı iletiniz ekibimize ulaştı. En kısa sürede sizinle iletişime geçeceğiz.
                </p>
            </div>
        `;
        alertBox.classList.remove("d-none");
        form.reset();
        alertBox.scrollIntoView({ behavior: 'smooth' });
    } else {
        alert(`Teşekkürler Sayın ${name}! Mesajınız bize ulaştı, en kısa sürede dönüş yapacağız.`);
        form.reset();
    }
}

document.addEventListener("DOMContentLoaded", function() {
    console.log("Soluna web platformu hazır.");
});
