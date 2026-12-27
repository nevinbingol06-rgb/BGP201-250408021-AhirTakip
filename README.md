# BGP201-250408021-AhirTakip

BGP 201 Mobil Programlama dersi kapsamında React Native, Expo ve TypeScript kullanılarak geliştirilen **Ahır Takip Uygulaması**.

## Öğrenci Bilgileri
- **Ad Soyad:** Nevin Bingöl
- **Öğrenci No:** 250408021
- **Ders:** BGP 201 Mobil Programlama (2026 Güz)
- **Çalışma Şekli:** Bireysel

## Uygulamanın Amacı
Küçük ve orta ölçekli işletmelerde hayvan kayıtlarını, aşı takvimlerini, yem stoklarını ve ilaç barkod/bilgi sorgulama süreçlerini tek bir mobil uygulama üzerinden düzenli ve hızlı biçimde takip etmeyi sağlar.

## Özellik Listesi
- **Kullanıcı Kimlik Doğrulama:** Firebase Authentication ile kayıt olma ve giriş yapma (`AuthScreen`, `GirisScreen`)
- **Hayvan Yönetimi (CRUD):** Firestore tabanlı hayvan ekleme, listeleme, güncelleme, silme, arama ve detay görüntüleme (`HayvanListesiScreen`, `HayvanDetayScreen`)
- **Aşı Takibi:** Planlanan ve uygulanan aşıların takibi (`AsiTakibiScreen`)
- **İlaç Barkod ve Bilgi Rehberi:** Kamera/barkod tarayıcı (`BarkodTarayiciModal`, `IlacBarkodPaneli`) ile ilaç sorgulama, fayda/zarar ve kullanım rehberi
- **Hayvan Fotoğrafı Ekleme (Bonus):** Kamera/galeri kullanımı ve izin/izin reddi yönetimi (`HayvanFotoSecici`, `medyaService.ts`)
- **Yem Stoku ve Raporlar:** Yem sayacı paneli, sürü/süt verimi özet istatistikleri ve raporlar (`YemSayaciPaneli`, `RaporlarScreen`)
- **Ayarlar:** Uygulama ve bildirim tercihleri (`AyarlarScreen`)

## Kullanılan Kütüphaneler ve API'ler
- **Çatı:** React Native (Expo) + TypeScript
- **Navigasyon:** React Navigation (Stack + Bottom Tabs)
- **Arka Uç:** Firebase (Authentication + Cloud Firestore)
- **Harici REST API:** `src/services/api.ts` ve `src/services/ilacApiService.ts` üzerinden asenkron `fetch`/`axios` veri çekme (yükleniyor ve hata durumları yönetimiyle)
- **Cihaz Donanımı:** Kamera / galeri ve barkod tarama izin yönetimi

## Kurulum ve Çalıştırma
```bash
git clone [https://github.com/nevinbingol06-rgb/BGP201-250408021-AhirTakip.git](https://github.com/nevinbingol06-rgb/BGP201-250408021-AhirTakip.git)
cd BGP201-250408021-AhirTakip
npm install
npx expo start
