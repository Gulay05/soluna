# Soluna

Kocaeli Üniversitesi Teknoloji Fakültesi, Bilişim Sistemleri Mühendisliği bölümü **TBL303 Web Tasarımı** dersi kapsamında hazırlanmış eğitim projesidir.

**Hazırlayan:** Gülayym Soltanova

Soluna; veteriner kliniği, petshop ve sahiplendirme hizmetlerini tek çatıda anlatan statik bir web sitesidir. Gerçek bir ticari işletme değildir, ödeme almaz ve üniversite veya bir klinik adına resmi hizmet sunmaz.

## Canlı site

Yayın adresi GitHub Pages üzerindedir:

https://gulay05.github.io/soluna/

## Özellikler

- Kurumsal sayfalar: ana sayfa, hakkımızda, misyon ve vizyon, birimler, duyurular ve iletişim
- Petshop kataloğu, ürün detayı, favoriler, sepet ve eğitim amaçlı ödeme ekranı
- Sahiplendirme ilanları ve başvuru akışı
- Randevu oluşturma
- Müşteri kaydı, girişi ve profili
- Yönetici paneli: ürün, sipariş, randevu, duyuru, personel ve istatistik yönetimi
- Veriler tarayıcının `localStorage` alanında tutulur; ayrı bir sunucu veya veritabanı yoktur

## Teknik yapı

HTML, CSS ve JavaScript ile hazırlanmıştır. Bootstrap 5, Bootstrap Icons ve Chart.js CDN üzerinden yüklenir. Projeyi çalıştırmak için bir derleme adımı gerekmez.

```text
index.html          Ana sayfa
hakkimizda.html     Kurumsal tanıtım
urunler.html        Petshop kataloğu
sahiplendirme.html  Sahiplendirme
randevu.html        Randevu
login.html          Giriş
admin/              Yönetici paneli
css/                Stiller
js/                 Veri, sepet, kimlik ve panel kodu
fotolar/            Projede kullanılan görseller
```

Dosyaları bir statik sunucuyla açın. `index.html` dosyasını doğrudan tarayıcıda açmak bazı tarayıcılarda yerel depolama ve göreli yolları kısıtlayabilir. VS Code Live Server veya GitHub Pages uygundur.

## Eğitim sınırları

- Sepetteki ödeme ekranı kart bilgisini kaydetmez ve bankaya bağlanmaz. Sipariş yalnızca tarayıcıda örnek kayıt olarak oluşur.
- Fiyatlar gerçek market fiyatı değildir.
- Adres, telefon ve e-posta örnek iletişim bilgileridir.
- Giriş sistemi gerçek bir güvenlik katmanı değildir. Hesaplar ve oturumlar yalnızca o tarayıcıda durur; başka bir cihaza geçmez. Şifreler sunucuda saklanmaz.

## Şablon ve üçüncü taraf kaynaklar

Arayüz, [uiCookies Pawprint](https://uicookies.com/demo/#pawprint) şablonunun renk, logo ve kart düzeninden uyarlanmıştır. Şablonun kullanım koşulu, sitede görünür atıf bırakılmasını gerektirir. Bu atıf alt bilgide korunmuştur.

Bootstrap, Bootstrap Icons ve Chart.js kendi lisanslarıyla CDN üzerinden kullanılır. Ürün ve hayvan fotoğraflarının bir kısmı proje sahibine aittir. Stok görseller Unsplash adreslerinden bağlanır.

## Lisans

Ders projesi kaynak kodu eğitim amaçlı paylaşılmıştır. uiCookies Pawprint düzeni ve üçüncü taraf kütüphaneler kendi lisanslarına tabidir. Bu depo, şablonun lisansını değiştirmez.
