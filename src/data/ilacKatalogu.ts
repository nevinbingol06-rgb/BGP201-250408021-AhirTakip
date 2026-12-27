export type IlacKaynagi = 'katalog' | 'kullanici' | 'api';

export interface IlacKatalogKaydi {
  barkod: string;
  ilacAdi: string;
  etkenMadde: string;
  kategori: string;
  kullanimAlani: string;
  yanEtkilerVeUyarilar: string;
  etArinmaSuresi: string;
  sutArinmaSuresi: string;
  kontrendikasyonlar: string;
  kaynak: IlacKaynagi;
  kaynakAdi?: string;
  firmaAdi?: string;
  receteTuru?: string;
  kullanimYolu?: string;
  durum?: string;
}

export const YEREL_ILAC_KATALOGU: IlacKatalogKaydi[] = [
  {
    barkod: '8690001112226',
    ilacAdi: 'Oksitetrasiklin %20 LA (Örnek)',
    etkenMadde: 'Oksitetrasiklin',
    kategori: 'Antibiyotik (Geniş Spektrumlu)',
    kullanimAlani:
      'Sığır, koyun ve keçilerde solunum yolu enfeksiyonları, ayak çürüğü, şarbon/pastörelloz gibi bakteriyel enfeksiyonların tedavisinde kullanılır.',
    yanEtkilerVeUyarilar:
      'Enjeksiyon bölgesinde geçici şişlik ve ağrı oluşabilir. Aşırı veya yanlış kullanımda sindirim florasını bozabilir ve antibiyotik direnci geliştirebilir. Arınma süreleri dolmadan et ve süt tüketime sunulmamalıdır.',
    etArinmaSuresi: '28 gün (prospektüse göre kontrol ediniz)',
    sutArinmaSuresi: '7 gün (prospektüse göre kontrol ediniz)',
    kontrendikasyonlar:
      'Tetrasiklinlere duyarlı hayvanlarda ve ağır böbrek/karaciğer yetmezliğinde kullanılmamalıdır.',
    kaynak: 'katalog',
  },
  {
    barkod: '8690123456789',
    ilacAdi: 'İvermektin %1 Enjeksiyonluk (Örnek)',
    etkenMadde: 'İvermektin',
    kategori: 'Antiparaziter',
    kullanimAlani:
      'Büyükbaş ve küçükbaş hayvanlarda iç parazitler (mide-bağırsak kurtları, akciğer kıl kurtları) ile dış parazitlere (kene, uyuz, bit, sinek larvası) karşı kullanılır.',
    yanEtkilerVeUyarilar:
      'Sadece deri altı (SC) uygulanır; damar içi veya kas içi uygulanmamalıdır. Enjeksiyon yerinde hafif şişlik görülebilir. Çevre ve su canlıları için toksiktir; boş ambalajlar uygun şekilde imha edilmelidir.',
    etArinmaSuresi: '35 gün (prospektüse göre kontrol ediniz)',
    sutArinmaSuresi: 'İnsan tüketimine süt veren sağmal hayvanlarda kullanılmamalıdır',
    kontrendikasyonlar:
      'Sağmal inek ve koyunlarda laktasyon döneminde ve doğuma yakın kuru dönemde önerilmez.',
    kaynak: 'katalog',
  },
  {
    barkod: '8691112223337',
    ilacAdi: 'Amoksisilin LA %15 (Örnek)',
    etkenMadde: 'Amoksisilin Trihidrat',
    kategori: 'Antibiyotik (Penisilin Grubu)',
    kullanimAlani:
      'Mastitis, metritis, solunum ve idrar yolu enfeksiyonları ile yumuşak doku enfeksiyonlarının tedavisinde veteriner hekim kontrolünde kullanılır.',
    yanEtkilerVeUyarilar:
      'Penisilin duyarlılığı olan hayvanlarda alerjik reaksiyon (anafilaksi, ürtiker) riski vardır. Uygulama sonrası hayvan bir süre gözlemlenmelidir.',
    etArinmaSuresi: '21 gün (prospektüse göre kontrol ediniz)',
    sutArinmaSuresi: '3 gün (prospektüse göre kontrol ediniz)',
    kontrendikasyonlar:
      'Penisilin ve sefalosporin alerjisi bilinen hayvanlarda kullanılmamalıdır.',
    kaynak: 'katalog',
  },
  {
    barkod: '8692223334448',
    ilacAdi: 'Fluniksin Meglumin %5 (Örnek)',
    etkenMadde: 'Fluniksin Meglumin',
    kategori: 'Ağrı Kesici / Ateş Düşürücü (NSAID)',
    kullanimAlani:
      'Ateşli solunum yolu hastalıkları, akut mastitis, kolik ve kas-iskelet sistemi iltihaplarında ağrı ve ateşin kontrolü için destekleyici olarak kullanılır.',
    yanEtkilerVeUyarilar:
      'Uzun süreli veya yüksek doz kullanımda mide-bağırsak ülseri, iştahsızlık ve böbrek hasarı riski oluşturabilir. Damar içi uygulamanın yavaş yapılması önerilir.',
    etArinmaSuresi: '10–14 gün (prospektüse göre kontrol ediniz)',
    sutArinmaSuresi: '2–3 gün (prospektüse göre kontrol ediniz)',
    kontrendikasyonlar:
      'Dehidre (susuz kalmış), böbrek veya karaciğer yetmezliği olan hayvanlarda ve gebe hayvanlarda dikkatli kullanılmalıdır.',
    kaynak: 'katalog',
  },
  {
    barkod: '8693334445559',
    ilacAdi: 'Albendazol %10 Oral Süspansiyon (Örnek)',
    etkenMadde: 'Albendazol',
    kategori: 'Antiparaziter (Oral)',
    kullanimAlani:
      'Sığır, koyun ve keçilerde karaciğer kelebeği, şeritler ile mide-bağırsak ve akciğer kıl kurtlarının kontrolü amacıyla ağızdan uygulanır.',
    yanEtkilerVeUyarilar:
      'Gebeliğin ilk döneminde embriyotoksik/teratojenik etki (yavru atma veya anomali) riski taşır. Dozaj hayvanın canlı ağırlığına göre doğru hesaplanmalıdır.',
    etArinmaSuresi: '14 gün (prospektüse göre kontrol ediniz)',
    sutArinmaSuresi: '5 gün (prospektüse göre kontrol ediniz)',
    kontrendikasyonlar:
      'Gebeliğin ilk 45 günü (koyun/keçide ilk 30 gün) kesinlikle kullanılmamalıdır.',
    kaynak: 'katalog',
  },
  {
    barkod: '8694445556660',
    ilacAdi: 'Vitamin AD3E Enjeksiyonluk (Örnek)',
    etkenMadde: 'Vitamin A, D3, E',
    kategori: 'Vitamin / Mineral Takviyesi',
    kullanimAlani:
      'Büyüme ve gelişme geriliği, döl verimi düşüklüğü, stres durumları, buzağı/kuzu zayıflığı ve vitamin eksikliklerinin önlenmesi ile tedavisinde destek olarak kullanılır.',
    yanEtkilerVeUyarilar:
      'Aşırı ve sık doz uygulamasında yağda çözünen vitamin birikimi (hipervitaminoz) ve enjeksiyon yerinde doku tahrişi görülebilir. Serin ve ışıktan uzak saklanmalıdır.',
    etArinmaSuresi: '0 gün (prospektüse göre kontrol ediniz)',
    sutArinmaSuresi: '0 gün (prospektüse göre kontrol ediniz)',
    kontrendikasyonlar:
      'Önerilen doz aşılmamalıdır; yağlı çözelti olduğu için damar içi uygulanmamalıdır.',
    kaynak: 'katalog',
  },
  {
    barkod: '8695556667771',
    ilacAdi: 'Selenyum + Vitamin E (Örnek)',
    etkenMadde: 'Sodyum Selenit, Vitamin E',
    kategori: 'Mineral / Vitamin Takviyesi',
    kullanimAlani:
      'Buzağı ve kuzularda beyaz kas hastalığının önlenmesi ve tedavisinde, bağışıklık desteği ve kas sağlığının korunmasında kullanılır.',
    yanEtkilerVeUyarilar:
      'Selenyum dar güvenlik aralığına sahiptir; aşırı doz ciddi zehirlenmeye (solunum güçlüğü, kas titremesi, şok) yol açabilir. Canlı ağırlığa göre kesin dozaj uygulanmalıdır.',
    etArinmaSuresi: '0–14 gün (ürün prospektüsüne göre kontrol ediniz)',
    sutArinmaSuresi: '0 gün (ürün prospektüsüne göre kontrol ediniz)',
    kontrendikasyonlar:
      'Bölgede selenyum fazlalığı veya başka selenyum takviyesi kullanımında veteriner hekime danışmadan tekrarlanmamalıdır.',
    kaynak: 'katalog',
  },
  {
    barkod: '8696667778882',
    ilacAdi: 'Meloksikam 20 mg/ml (Örnek)',
    etkenMadde: 'Meloksikam',
    kategori: 'Ağrı Kesici / Antiinflamatuar (NSAID)',
    kullanimAlani:
      'Buzağı ishallerinde, solunum yolu enfeksiyonlarında ve akut mastitis olgularında ağrı, şişlik ve ateşin azaltılması için antibiyotik tedavisine destek olarak kullanılır.',
    yanEtkilerVeUyarilar:
      'Nadir olarak enjeksiyon bölgesinde geçici şişlik ve sindirim sistemi tahrişi görülebilir. Diğer NSAID veya kortizon türevleriyle birlikte kullanılmamalıdır.',
    etArinmaSuresi: '15 gün (prospektüse göre kontrol ediniz)',
    sutArinmaSuresi: '5 gün (prospektüse göre kontrol ediniz)',
    kontrendikasyonlar:
      '1 haftalıktan küçük buzağılarda, ciddi böbrek/karaciğer yetmezliğinde ve mide-bağırsak kanaması şüphesinde kullanılmamalıdır.',
    kaynak: 'katalog',
  },
  {
    barkod: '8697778889993',
    ilacAdi: 'Kalsiyum Boroglukonat %20 (Örnek)',
    etkenMadde: 'Kalsiyum Boroglukonat / Magnezyum',
    kategori: 'Mineral / Metabolik Destek',
    kullanimAlani:
      'Doğum felci (hipokalsemi / süt humması) ve çayır tetanisi gibi akut mineral eksikliklerinin acil destek tedavisinde veteriner hekim tarafından uygulanır.',
    yanEtkilerVeUyarilar:
      'Hızlı damar içi infüzyon kalp ritim bozukluğu (aritmi) ve ani kalp durmasına neden olabilir. Vücut sıcaklığına ısıtılmış çözelti çok yavaş ve kalp atışı izlenerek uygulanmalıdır.',
    etArinmaSuresi: '0 gün (prospektüse göre kontrol ediniz)',
    sutArinmaSuresi: '0 gün (prospektüse göre kontrol ediniz)',
    kontrendikasyonlar:
      'Hiperkalsemi ve ağır kalp yetmezliği durumlarında kullanılmamalıdır.',
    kaynak: 'katalog',
  },
  {
    barkod: '8698889990004',
    ilacAdi: 'Tilozin %20 Enjeksiyonluk (Örnek)',
    etkenMadde: 'Tilozin',
    kategori: 'Antibiyotik (Makrolid)',
    kullanimAlani:
      'Solunum yolu enfeksiyonları, mikoplazma kaynaklı hastalıklar, mastitis ve ayak çürüğü gibi bakteriyel enfeksiyonlarda kullanılır.',
    yanEtkilerVeUyarilar:
      'Enjeksiyon yerinde lokal ağrı ve şişlik yapabilir. Tek enjeksiyon bölgesine yüksek hacimde uygulama yapılmamalı, gerekirse doz bölünmelidir.',
    etArinmaSuresi: '21 gün (prospektüse göre kontrol ediniz)',
    sutArinmaSuresi: '4 gün (prospektüse göre kontrol ediniz)',
    kontrendikasyonlar:
      'Makrolid grubu antibiyotiklere alerjisi olan hayvanlarda ve atlarda kullanılmamalıdır.',
    kaynak: 'katalog',
  },
];
