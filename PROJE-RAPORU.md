# SOLUNA – Veteriner Kliniği, Petshop ve Hayvan Sahiplendirme Merkezi

T.C. KOCAELİ ÜNİVERSİTESİ  
TEKNOLOJİ FAKÜLTESİ  
BİLİŞİM SİSTEMLERİ MÜHENDİSLİĞİ  
2026–2027 GÜZ DÖNEMİ  
WEB TASARIMI DERSİ

Hazırlayan: Gülayym Soltanova  
Öğrenci numarası: Sonradan eklenecek  
Proje dosyaları paylaşım bağlantısı: Sonradan eklenecek  
Canlı web sitesi bağlantısı: Sonradan eklenecek

Bu metin, ders dosyalarında ayrı bir rapor şablonu bulunmadığı için standart akademik bölümlerle hazırlanmıştır. Teslim öncesi öğretim elemanının şablonu varsa bölümler o şablona taşınmalıdır. PDF adı öğrenci numarasıyla oluşturulmalıdır.

## 1. Projenin tanıtımı

Soluna; veteriner kliniği, petshop ve hayvan sahiplendirme hizmetlerini tek sitede toplayan bir ön yüz projesidir. Ziyaretçi sayfaları gezebilir. Sepet, sipariş, randevu, favori ve sahiplendirme başvurusu müşteri girişi ister. Yönetici aynı giriş ekranından yönetim paneline ulaşır.

Site gerçek bir klinik veya üniversite hizmeti değildir. Adres, telefon ve e-posta eğitim projesi için örnek bilgilerdir.

## 2. Projenin amacı

Amaç, hazır bir duyarlı şablonu bir sektöre göre özelleştirmek; menü, slider, ürün, hizmet, duyuru, istatistik, iletişim ve yönetim işlemlerini tarayıcıda çalışan bir demo olarak göstermektir.

## 3. Sektör araştırması

Evcil hayvan sahipleri klinik, mama, bakım ve sahiplendirme bilgisini ayrı yerlerde arar. Soluna bu ihtiyaçları aynı menüde toplar. İçerikler satın alma değil; muayene, ürün inceleme, randevu ve yuva bulma akışına göre yazılmıştır.

## 4. İhtiyaç analizi

Ziyaretçi ürün ve ilanları görebilmelidir. Müşteri kendi sepetini, siparişini, randevusunu ve başvurusunu takip edebilmelidir. Yönetici ürün, duyuru, slider, randevu, sipariş, personel ve site ayarlarını güncelleyebilmelidir. Kayıtlar sayfa yenilense de aynı tarayıcıda kalmalıdır.

## 5. Hazır şablon seçimi

Arayüz, uiCookies Pawprint şablonunun renk, logo ve kart düzeninden uyarlanmıştır. Menü, sayfalar ve yönetim paneli ders isterlerine göre genişletilmiştir.

## 6. Şablonun kaynak bağlantısı

Şablon tanıtımı: https://uicookies.com/demo/#pawprint

Footer’da da bu bağlantı bulunmaktadır.

## 7. Kullanılan teknolojiler

HTML5, CSS3, JavaScript, Bootstrap 5, Bootstrap Icons ve Chart.js kullanılmıştır. Veriler LocalStorage’da, duyuru ekleri IndexedDB’de tutulur. Oturum bilgisi SessionStorage’dadır. PHP, Node.js, veritabanı sunucusu veya ödeme kuruluşu yoktur. Proje `index.html` üzerinden statik sunucuda açılır.

## 8. Web sitesi tasarımı

Koyu yeşil, krem, beyaz ve altın tonları korunmuştur. Üst menü ve footer müşteri sayfalarında ortaktır. Ana sayfada üç slayt, hizmet kartları, ürünler, sahiplendirme ilanları ve en az beş duyuru vardır. Slaytlar otomatik değişir; bağlantılar ilgili detay sayfasına gider.

## 9. Müşteri paneli

Kayıt, giriş, çıkış, profil, adres, favori, sepet, sipariş, randevu ve sahiplendirme kayıtları müşteri hesabına bağlıdır. Aynı e-posta ile ikinci kayıt engellenir. Giriş yapmadan işlem yapılmak istenirse giriş penceresi açılır.

## 10. Yönetici paneli

Yönetici kullanıcı adı `admin` olan hesapla ortak giriş sayfasından içeri girer. Masaüstünde menü solda, içerik sağdadır. Dar ekranda menü açılıp kapanır. Panelde katalog, duyuru, randevu, sipariş, müşteri, sahiplendirme, mesaj, sayfa içeriği, ayar, yönetici hesabı ve personel modülleri vardır.

## 11. Veri yönetimi

`js/data.js` içindeki `SolunaDB` başlangıç verisini yalnızca ilgili kayıt yoksa oluşturur. Yönetici değişiklikleri her yenilemede silinmez. Eski Ankara klinik adresi, eski telefon ve `Can Aksoy` adı bir kez güncellenir. Kart numarası ve CVV saklanmaz.

LocalStorage yalnızca aynı tarayıcı profilinde durur. Başka bilgisayara kendiliğinden geçmez. Depolama dolarsa kayıt işlemi hata bildirimi verir.

Giriş kontrolü eğitim amaçlıdır. Şifreler tarayıcıda düz metin olarak durur ve gerçek bir güvenlik sağlamaz.

## 12. İstatistiksel grafikler

Sayılarla Soluna sayfası ve yönetim istatistikleri Chart.js ile çizilir. Aylık randevu, aylık sipariş, kategori dağılımı, hayvan türü, hizmet talebi, sipariş durumu ve satış tutarı mevcut kayıtlardan hesaplanır. Kayıt yoksa ilgili dönem sıfır görünür.

## 13. Responsive tasarım

Bootstrap ızgarası ve `css/responsive.css` kullanılır. Yönetici menüsü 992 pikselin altında çekmece olarak açılır. Tüm cihazlarda tek tek görsel kontrol bu çalışmada tamamlanmamıştır.

## 14. Yenilikçi özellikler

Tek giriş ekranı yönetici ve müşteriyi ayırır. Randevuda geçmiş saat ve aynı personelin dolu saati engellenir. Siparişte stok düşülür; iptalde stok bir kez geri yazılır. Duyuru ekleri IndexedDB’de saklanır.

## 15. Karşılaşılan sorunlar

`js/data.js` dosyası veri katmanı yerine yalnızca güncelleme kodu haline gelmişti. Bu yüzden `SolunaDB` tanımsız kalıyor, menü, slayt, ürün, ilan, duyuru ve footer oluşmuyordu. Daha önceki toplu değiştirme `address` ve `dropdown` gibi kelimeleri bozmuştu. Yedekteki veri dosyasında bu bozulma duruyordu.

## 16. Sorunların çözüm yöntemleri

Veri katmanı yedekten geri alındı, bozuk `dr` parçaları düzeltildi ve personel ile iletişim güncellemesi tek seferlik taşıma olarak eklendi. Randevu personeli bu listeden seçilir. Hakkımızda sayfası aynı listeyi gösterir.

## 17. Test sonuçları

6 Aralık 2026 tarihinde proje `http://127.0.0.1:8765` adresinde açıldı.

Yapılanlar:

- Ana sayfada logo, menü, üç slayt, hizmetler, ürünler, Maya ve Luna dahil ilanlar, beş duyuru ve footer göründü.
- Footer adresi Umuttepe, telefonlar ve `soluna@gmail.com` olarak geldi.
- Ana sayfa sayaçları 2 müşteri, 10 ürün, 3 randevu ve 0 sahiplendirilen hayvan gösterdi.
- Yanlış yönetici şifresi reddedildi. Doğru hesap yönetim paneline yönlendi.
- 1400 piksel genişlikte yönetim menüsü solda, içerik sağda ölçüldü.
- Listelenen müşteri, yönetim ve görsel adresleri HTTP 200 döndü.
- JavaScript dosyalarında sözdizimi kontrolü hatasız tamamlandı.
- Misafir sepete ürün ekleyemedi. Yeni kayıt alındı, aynı e-posta ikinci kez reddedildi.
- Sepete ekleme stoku 1 düşürdü. İkinci boş sepet siparişi oluşmadı. Stok test sonunda eski değere alındı.
- Geçmiş randevu reddedildi. Aynı personel ve saat ikinci kez reddedildi. Kuaför hizmetinde yalnızca Deniz Eren listelendi.
- Aynı hayvan için ikinci başvuru reddedildi. Test kayıtları silindi.

Yapılmayanlar:

- Her yönetim formunun düğmesine tarayıcıda tek tek basılmadı.
- PDF ve Word yükleme penceresi tıklanarak denenmedi.
- Gerçek telefon, tablet ve Netlify yayını denenmedi.
- Ödeme ekranındaki düğmeye elle basılmadı; sipariş fonksiyonu sayfa betiği üzerinden çağrıldı.

## 18. Projenin ekran görüntüleri

Teslim PDF’ine ana sayfa, ürün detayı, iletişim, istatistik ve yönetim paneli görüntüleri eklenmelidir. Bu metin dosyasına görüntü gömülmemiştir.

## 19. Yayınlama ve teslim

Dosyalar olduğu gibi Netlify veya GitHub Pages köküne yüklenebilir. Derleme gerekmez. Paylaşım bağlantısı ve canlı adres kapaktaki boş alanlara yazılmalıdır. Rapor, öğrenci numarasıyla adlandırılmış PDF olarak e-destek sistemine yüklenmelidir.

## 20. Sonuç

Soluna, dersin istediği ön yüz kapsamını tarayıcı deposuyla çalışan bir demo olarak sunar. Ana sayfayı boş bırakan veri katmanı hatası giderilmiştir. Canlı yayın ve kapak bağlantıları öğrencinin yüklemesinden sonra tamamlanmalıdır.

## 21. Kaynakça

- uiCookies Pawprint. https://uicookies.com/demo/#pawprint
- Bootstrap 5. https://getbootstrap.com/docs/5.3/
- Bootstrap Icons. https://icons.getbootstrap.com/
- Chart.js. https://www.chartjs.org/docs/latest/
- MDN, Window.localStorage. https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
