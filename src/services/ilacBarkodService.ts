import { IlacKatalogKaydi, YEREL_ILAC_KATALOGU } from '../data/ilacKatalogu';

export interface IlacBarkodKaydi {
  id: string;
  barkod: string;
  ilacAdi: string;
  adet: number;
  guncellemeTarihi: string;
  barkodTipi?: string;
  kullanimAlani?: string;
  yanEtkilerVeUyarilar?: string;
  etArinmaSuresi?: string;
  sutArinmaSuresi?: string;
  kontrendikasyonlar?: string;
}

export interface ManuelIlacNotlari {
  ilacAdi?: string;
  barkodTipi?: string;
  kullanimAlani?: string;
  yanEtkilerVeUyarilar?: string;
  etArinmaSuresi?: string;
  sutArinmaSuresi?: string;
  kontrendikasyonlar?: string;
}

const BARKOD_TIP_ETIKETLERI: Record<string, string> = {
  ean13: 'EAN-13',
  ean8: 'EAN-8',
  code128: 'Code 128',
  code39: 'Code 39',
  qr: 'QR Kod',
  datamatrix: 'DataMatrix',
  upc_a: 'UPC-A',
  upc_e: 'UPC-E',
  itf14: 'ITF-14',
  pdf417: 'PDF417',
};

export function barkodTemizle(deger: string): string {
  return deger
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/^\](?:C1|d2|Q3|e0)/i, '')
    .replace(/\s+/g, '')
    .trim();
}

export function barkodGecerliMi(barkod: string): boolean {
  const temiz = barkodTemizle(barkod);
  return temiz.length >= 4 && temiz.length <= 128;
}

export function barkodTipiEtiketi(tip?: string): string {
  if (!tip) return 'Manuel';
  const anahtar = tip.trim().toLowerCase();
  return BARKOD_TIP_ETIKETLERI[anahtar] ?? tip.toUpperCase();
}

/**
 * EAN-8, UPC-A (12), EAN-13 ve GTIN-14 için standart GS1 Modulo-10
 * kontrol hanesini doğrular. Bulanık karede yanlış okunan sayıları eler.
 */
export function gs1CheckDigitGecerliMi(rakamlar: string): boolean {
  if (!/^\d+$/.test(rakamlar)) return false;
  if (![8, 12, 13, 14].includes(rakamlar.length)) return false;

  const uzunluk = rakamlar.length;
  let toplam = 0;
  for (let i = 0; i < uzunluk - 1; i++) {
    const rakam = Number(rakamlar[i]);
    const sagdanPozisyon = uzunluk - 1 - i;
    toplam += sagdanPozisyon % 2 === 1 ? rakam * 3 : rakam;
  }
  const beklenen = (10 - (toplam % 10)) % 10;
  return beklenen === Number(rakamlar[uzunluk - 1]);
}

export function barkodOkumaDogrula(
  hamDeger: string,
  tip?: string
): { gecerli: boolean; temizKod: string; gosterimKodu: string } {
  const temizHam = barkodTemizle(hamDeger);
  if (!barkodGecerliMi(temizHam)) {
    return { gecerli: false, temizKod: '', gosterimKodu: '' };
  }

  const cozumlenen = gs1BarkodCozumle(temizHam);
  const kucukTip = (tip ?? '').trim().toLowerCase();

  // EAN-13 / EAN-8 / UPC-A gibi sayısal perakende barkodlarda kontrol hanesini zorunlu tut
  if (
    kucukTip === 'ean13' ||
    kucukTip === 'ean8' ||
    kucukTip === 'upc_a' ||
    /^(?:0\d{13}|\d{13}|\d{12}|\d{8})$/.test(cozumlenen)
  ) {
    // UPC-A (12 hane) geçerliyse başına 0 ekleyip EAN-13 biçiminde de kontrol et
    if (cozumlenen.length === 12) {
      const gecerliUpc = gs1CheckDigitGecerliMi(cozumlenen);
      return {
        gecerli: gecerliUpc,
        temizKod: cozumlenen,
        gosterimKodu: cozumlenen,
      };
    }

    if ([8, 13, 14].includes(cozumlenen.length)) {
      const gecerli = gs1CheckDigitGecerliMi(cozumlenen);
      return {
        gecerli,
        temizKod: cozumlenen,
        gosterimKodu: cozumlenen,
      };
    }

    if (kucukTip === 'ean13' || kucukTip === 'ean8' || kucukTip === 'upc_a') {
      return { gecerli: false, temizKod: '', gosterimKodu: '' };
    }
  }

  return {
    gecerli: true,
    temizKod: temizHam,
    gosterimKodu: cozumlenen,
  };
}

/**
 * GS1 DataMatrix / GS1-128 gibi ilaç kutusu karekodlarından GTIN (AI 01)
 * değerini ayıklar; düz barkodlarda temizlenmiş değeri döndürür.
 */
export function gs1BarkodCozumle(hamDeger: string): string {
  const temiz = barkodTemizle(hamDeger);
  if (!temiz) return '';

  const parantezliGtin = temiz.match(/\(01\)(\d{14})/);
  if (parantezliGtin?.[1]) {
    const gtin = parantezliGtin[1];
    return gtin.startsWith('0') ? gtin.slice(1) : gtin;
  }

  const duzGs1Gtin = temiz.match(/^01(\d{14})(?:17|10|21|11|30|$)/);
  if (duzGs1Gtin?.[1]) {
    const gtin = duzGs1Gtin[1];
    return gtin.startsWith('0') ? gtin.slice(1) : gtin;
  }

  if (/^\d{14}$/.test(temiz) && temiz.startsWith('0')) {
    return temiz.slice(1);
  }

  return temiz;
}

export function barkodAdaylariOlustur(hamDeger: string): string[] {
  const adaylar = new Set<string>();
  const temiz = barkodTemizle(hamDeger);
  if (temiz) adaylar.add(temiz);

  const cozumlenen = gs1BarkodCozumle(temiz);
  if (cozumlenen) adaylar.add(cozumlenen);

  if (/^\d{13}$/.test(cozumlenen)) {
    adaylar.add(`0${cozumlenen}`);
  } else if (/^0\d{13}$/.test(cozumlenen)) {
    adaylar.add(cozumlenen.slice(1));
  }

  const parantezli = temiz.match(/\(01\)(\d{14})/);
  if (parantezli?.[1]) {
    adaylar.add(parantezli[1]);
    if (parantezli[1].startsWith('0')) {
      adaylar.add(parantezli[1].slice(1));
    }
  }

  const duzGs1 = temiz.match(/^01(\d{14})(?:17|10|21|11|30|$)/);
  if (duzGs1?.[1]) {
    adaylar.add(duzGs1[1]);
    if (duzGs1[1].startsWith('0')) {
      adaylar.add(duzGs1[1].slice(1));
    }
  }

  return Array.from(adaylar);
}

function kullaniciKaydiniKatalogaCevir(kayit: IlacBarkodKaydi): IlacKatalogKaydi {
  return {
    barkod: kayit.barkod,
    ilacAdi: kayit.ilacAdi,
    etkenMadde: 'Kullanıcı kaydı',
    kategori: 'Manuel Eklenen İlaç Notu',
    kullanimAlani:
      kayit.kullanimAlani?.trim() || 'Bu barkod için kullanım alanı notu henüz girilmedi.',
    yanEtkilerVeUyarilar:
      kayit.yanEtkilerVeUyarilar?.trim() ||
      'Bu barkod için yan etki / uyarı notu henüz girilmedi. Kullanım öncesi prospektüsü kontrol edin.',
    etArinmaSuresi: kayit.etArinmaSuresi?.trim() || 'Belirtilmedi (prospektüsü kontrol ediniz)',
    sutArinmaSuresi: kayit.sutArinmaSuresi?.trim() || 'Belirtilmedi (prospektüsü kontrol ediniz)',
    kontrendikasyonlar:
      kayit.kontrendikasyonlar?.trim() || 'Belirtilmedi (veteriner hekime danışınız)',
    kaynak: 'kullanici',
  };
}

export function ilacBilgisiBul(
  hamBarkod: string,
  kayitlar: ReadonlyArray<IlacBarkodKaydi> = []
): IlacKatalogKaydi | null {
  const adaylar = barkodAdaylariOlustur(hamBarkod);
  if (adaylar.length === 0) return null;

  for (const aday of adaylar) {
    const katalogEslesmesi = YEREL_ILAC_KATALOGU.find((ilac) => ilac.barkod === aday);
    if (katalogEslesmesi) return katalogEslesmesi;
  }

  for (const aday of adaylar) {
    const kullaniciEslesmesi = kayitlar.find(
      (k) =>
        k.barkod === aday &&
        Boolean(
          k.kullanimAlani?.trim() ||
            k.yanEtkilerVeUyarilar?.trim() ||
            k.etArinmaSuresi?.trim() ||
            k.sutArinmaSuresi?.trim() ||
            k.kontrendikasyonlar?.trim()
        )
    );
    if (kullaniciEslesmesi) {
      return kullaniciKaydiniKatalogaCevir(kullaniciEslesmesi);
    }
  }

  return null;
}

export function ilacAra(
  sorgu: string,
  kayitlar: ReadonlyArray<IlacBarkodKaydi> = []
): IlacKatalogKaydi[] {
  const q = sorgu.trim().toLocaleLowerCase('tr-TR');
  const ekKayitlar = kayitlar
    .filter((k) => !YEREL_ILAC_KATALOGU.some((i) => i.barkod === k.barkod))
    .filter((k) => Boolean(k.kullanimAlani?.trim() || k.yanEtkilerVeUyarilar?.trim()))
    .map(kullaniciKaydiniKatalogaCevir);

  const tumKaynak = [...YEREL_ILAC_KATALOGU, ...ekKayitlar];
  if (!q) return tumKaynak;

  return tumKaynak.filter((ilac) => {
    const metin = [
      ilac.ilacAdi,
      ilac.barkod,
      ilac.etkenMadde,
      ilac.kategori,
      ilac.kullanimAlani,
      ilac.yanEtkilerVeUyarilar,
    ]
      .join(' ')
      .toLocaleLowerCase('tr-TR');
    return metin.includes(q);
  });
}

function bosMetniAt(deger?: string): string | undefined {
  const temiz = deger?.trim();
  return temiz ? temiz : undefined;
}

export function manuelBarkodKaydet(
  mevcutKayitlar: ReadonlyArray<IlacBarkodKaydi>,
  hamBarkod: string,
  adet: number,
  ilacAdi?: string,
  ekBilgiler?: ManuelIlacNotlari
): IlacBarkodKaydi[] {
  const barkod = gs1BarkodCozumle(hamBarkod);
  const gecerliAdet = Number.isFinite(adet) && adet >= 0 ? Math.floor(adet) : 0;
  const simdi = new Date().toISOString();

  const varOlanIndex = mevcutKayitlar.findIndex((k) => k.barkod === barkod);

  const temizAdi = bosMetniAt(ilacAdi) ?? bosMetniAt(ekBilgiler?.ilacAdi);
  const barkodTipi = bosMetniAt(ekBilgiler?.barkodTipi);
  const kullanimAlani = bosMetniAt(ekBilgiler?.kullanimAlani);
  const yanEtkilerVeUyarilar = bosMetniAt(ekBilgiler?.yanEtkilerVeUyarilar);
  const etArinmaSuresi = bosMetniAt(ekBilgiler?.etArinmaSuresi);
  const sutArinmaSuresi = bosMetniAt(ekBilgiler?.sutArinmaSuresi);
  const kontrendikasyonlar = bosMetniAt(ekBilgiler?.kontrendikasyonlar);

  if (varOlanIndex >= 0) {
    const kopya = [...mevcutKayitlar];
    const mevcut = kopya[varOlanIndex];
    const guncellenen: IlacBarkodKaydi = {
      ...mevcut,
      ilacAdi: temizAdi ?? mevcut.ilacAdi,
      adet: gecerliAdet,
      guncellemeTarihi: simdi,
    };
    if (barkodTipi) guncellenen.barkodTipi = barkodTipi;
    if (kullanimAlani) guncellenen.kullanimAlani = kullanimAlani;
    if (yanEtkilerVeUyarilar) guncellenen.yanEtkilerVeUyarilar = yanEtkilerVeUyarilar;
    if (etArinmaSuresi) guncellenen.etArinmaSuresi = etArinmaSuresi;
    if (sutArinmaSuresi) guncellenen.sutArinmaSuresi = sutArinmaSuresi;
    if (kontrendikasyonlar) guncellenen.kontrendikasyonlar = kontrendikasyonlar;

    kopya[varOlanIndex] = guncellenen;
    return kopya;
  }

  const yeniKayit: IlacBarkodKaydi = {
    id: `${barkod}-${Date.now()}`,
    barkod,
    ilacAdi: temizAdi || `İlaç (${barkod})`,
    adet: gecerliAdet,
    guncellemeTarihi: simdi,
  };
  if (barkodTipi) yeniKayit.barkodTipi = barkodTipi;
  if (kullanimAlani) yeniKayit.kullanimAlani = kullanimAlani;
  if (yanEtkilerVeUyarilar) yeniKayit.yanEtkilerVeUyarilar = yanEtkilerVeUyarilar;
  if (etArinmaSuresi) yeniKayit.etArinmaSuresi = etArinmaSuresi;
  if (sutArinmaSuresi) yeniKayit.sutArinmaSuresi = sutArinmaSuresi;
  if (kontrendikasyonlar) yeniKayit.kontrendikasyonlar = kontrendikasyonlar;

  return [yeniKayit, ...mevcutKayitlar];
}

export function barkodFirestoreDocIdOlustur(barkod: string): string {
  const temiz = gs1BarkodCozumle(barkod);
  const guvenli = temiz.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 100);
  return guvenli || `barkod_${Date.now()}`;
}
