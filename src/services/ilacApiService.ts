import { IlacKatalogKaydi } from '../data/ilacKatalogu';
import { atcVeKategoriBilgisiGetir } from '../data/ilacBilgiRehberi';
import { barkodAdaylariOlustur, gs1BarkodCozumle } from './ilacBarkodService';

// 29.744 AKTİF + PASİF Türkiye ilacı (GTIN-14 -> ürün adı, ~2 MB, haftada 2 kez güncellenir)
const TR_TUM_ILAC_ISIMLERI_URL =
  'https://raw.githubusercontent.com/muratyasar7/titck-ilac-listesi/main/names.json';

// 7.987 aktif Türkiye ilacı (ATC kodu, etken madde, kategori, firma, reçete türü)
const TR_ILAC_DETAY_DB_URL =
  'https://raw.githubusercontent.com/Tip-Atlasi-Projesi/ilaclardb/main/data/json/ilac.json';

const OPEN_FDA_LABEL_URL = 'https://api.fda.gov/drug/label.json';
const OPEN_FDA_VET_EVENT_URL = 'https://api.fda.gov/animalandveterinary/event.json';
const OPEN_PRODUCTS_FACTS_URL = 'https://world.openproductsfacts.org/api/v3/product';
const OPEN_FOOD_FACTS_URL = 'https://world.openfoodfacts.org/api/v2/product';
const OPEN_BEAUTY_FACTS_URL = 'https://world.openbeautyfacts.org/api/v2/product';
const UPC_ITEM_DB_URL = 'https://api.upcitemdb.com/prod/trial/lookup';
const MYMEMORY_TRANSLATE_URL = 'https://api.mymemory.translated.net/get';
const WIKI_TR_SUMMARY_URL = 'https://tr.wikipedia.org/api/rest_v1/page/summary';

interface RawTrIlacKaydi {
  'İlaç Bilgisi'?: {
    'İlaç Adı'?: string;
    Barkod?: string | number;
    'ATC Kodu'?: string;
    Active_Ingredient?: string;
    Kullanım_Yolu?: string;
  };
  'Satıcı Bilgisi'?: {
    'Firma Adı'?: string;
    'Reçete Türü'?: string;
    Durumu?: string;
  };
  'Kategori Bilgisi'?: {
    Category_1?: string;
    Category_2?: string;
    Category_3?: string;
  };
}

interface TrIlacIndeksi {
  barkodaGore: Map<string, { kayit: IlacKatalogKaydi; atcKodu?: string; kategori1?: string }>;
  ilkKelimeyeGore: Map<string, { kayit: IlacKatalogKaydi; atcKodu?: string; kategori1?: string }>;
}

interface OpenFdaLabelResult {
  indications_and_usage?: string[];
  warnings_and_cautions?: string[];
  warnings?: string[];
  adverse_reactions?: string[];
  contraindications?: string[];
  openfda?: {
    brand_name?: string[];
    generic_name?: string[];
    manufacturer_name?: string[];
  };
}

interface OpenFdaLabelResponse {
  results?: OpenFdaLabelResult[];
}

interface OpenFdaVetEventResponse {
  results?: Array<{
    reaction?: Array<{ veddra_term_name?: string }>;
  }>;
}

interface OpenFactsProductResponse {
  status?: number | string;
  product?: {
    product_name?: string;
    product_name_tr?: string;
    generic_name?: string;
    brands?: string;
    categories?: string;
    ingredients_text?: string;
    ingredients_text_tr?: string;
    quantity?: string;
    allergens?: string;
    warnings?: string;
  };
}

interface UpcItemDbResponse {
  code?: string;
  total?: number;
  items?: Array<{
    title?: string;
    brand?: string;
    category?: string;
    description?: string;
  }>;
}

interface MyMemoryResponse {
  responseStatus?: number;
  responseData?: {
    translatedText?: string;
  };
}

interface WikiSummaryResponse {
  title?: string;
  extract?: string;
  type?: string;
}

export interface ApiAramaSonucu {
  ilac: IlacKatalogKaydi | null;
  agHatasi: boolean;
  denenenKaynaklar: string[];
}

interface OpenFdaBilgisi {
  kullanimAlani?: string;
  yanEtkiler?: string;
  uyarilar?: string;
  kontrendikasyonlar?: string;
  veterinerTepkiler?: string[];
  brandName?: string;
  genericName?: string;
  manufacturerName?: string;
}

let trIsimHaritasi: Map<string, string> | null = null;
let trIsimYuklemePromise: Promise<Map<string, string>> | null = null;

let trDetayIndeksi: TrIlacIndeksi | null = null;
let trDetayYuklemePromise: Promise<TrIlacIndeksi> | null = null;

const ETKEN_MADDE_SOZLUK: Array<[RegExp, string]> = [
  [/hidrobrom[uü]r/gi, 'hydrobromide'],
  [/hidroklor[uü]r/gi, 'hydrochloride'],
  [/sodyum/gi, 'sodium'],
  [/potasyum/gi, 'potassium'],
  [/kalsiyum/gi, 'calcium'],
  [/s[uü]lfat/gi, 'sulfate'],
  [/fosfat/gi, 'phosphate'],
  [/asetat/gi, 'acetate'],
  [/asetilsalisilik asit/gi, 'aspirin'],
  [/parasetamol/gi, 'acetaminophen'],
  [/oksitetrasiklin/gi, 'oxytetracycline'],
  [/doksisiklin/gi, 'doxycycline'],
  [/amoksisilin/gi, 'amoxicillin'],
  [/ampisilin/gi, 'ampicillin'],
  [/klavulanik asit/gi, 'clavulanate'],
  [/seftriakson/gi, 'ceftriaxone'],
  [/sefuroksim/gi, 'cefuroxime'],
  [/azitromisin/gi, 'azithromycin'],
  [/klaritromisin/gi, 'clarithromycin'],
  [/siprofloksasin/gi, 'ciprofloxacin'],
  [/enrofloksasin/gi, 'enrofloxacin'],
  [/gentamisin/gi, 'gentamicin'],
  [/ivermektin/gi, 'ivermectin'],
  [/albendazol/gi, 'albendazole'],
  [/meloksikam/gi, 'meloxicam'],
  [/fluniksin/gi, 'flunixin'],
  [/ketoprofen/gi, 'ketoprofen'],
  [/ibuprofen/gi, 'ibuprofen'],
  [/diklofenak/gi, 'diclofenac'],
  [/naproksen/gi, 'naproxen'],
  [/s[uü]lfametoksazol/gi, 'sulfamethoxazole'],
  [/trimetoprim/gi, 'trimethoprim'],
  [/deksametazon/gi, 'dexamethasone'],
  [/prednizolon/gi, 'prednisolone'],
  [/tilozin/gi, 'tylosin'],
];

function metinKisalt(metin?: string, maxUzunluk = 320): string | undefined {
  if (!metin) return undefined;
  const temiz = metin.replace(/\s+/g, ' ').trim();
  if (!temiz) return undefined;
  if (temiz.length <= maxUzunluk) return temiz;
  return `${temiz.slice(0, maxUzunluk - 1).trim()}…`;
}

function turkceAsciiyeCevir(metin: string): string {
  return metin
    .replace(/ğ/g, 'g')
    .replace(/Ğ/g, 'G')
    .replace(/ü/g, 'u')
    .replace(/Ü/g, 'U')
    .replace(/ş/g, 's')
    .replace(/Ş/g, 'S')
    .replace(/ı/g, 'i')
    .replace(/İ/g, 'I')
    .replace(/ö/g, 'o')
    .replace(/Ö/g, 'O')
    .replace(/ç/g, 'c')
    .replace(/Ç/g, 'C');
}

function markaIlkKelimesi(urunAdi: string): string {
  const temiz = urunAdi.trim().split(/[\s,/(]+/)[0] ?? '';
  return turkceAsciiyeCevir(temiz).replace(/[^a-zA-Z0-9-]/g, '').toUpperCase();
}

function etkenMaddeIngilizceyeCevir(etkenMadde: string): string {
  let sonuc = etkenMadde.trim();
  for (const [kalip, karsilik] of ETKEN_MADDE_SOZLUK) {
    sonuc = sonuc.replace(kalip, karsilik);
  }
  return turkceAsciiyeCevir(sonuc);
}

function ilkAramaTerimi(metin: string): string {
  const parcalar = metin
    .split(/[,+;/]/)
    .map((p) => p.trim())
    .filter(Boolean);
  const ilk = parcalar[0] ?? metin;
  return etkenMaddeIngilizceyeCevir(ilk).split(/\s+/)[0] ?? '';
}

function gtin14Yap(barkod: string): string {
  const sadeceRakam = barkod.replace(/\D/g, '');
  if (!sadeceRakam) return '';
  return sadeceRakam.length <= 14 ? sadeceRakam.padStart(14, '0') : sadeceRakam;
}

async function fetchJsonZamanAsimli<T>(
  url: string,
  zamanAsimiMs = 9000,
  extraHeaders?: Record<string, string>
): Promise<{ veri: T | null; ok: boolean; durum?: number; agHatasi: boolean }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), zamanAsimiMs);
  try {
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        ...extraHeaders,
      },
      signal: controller.signal,
    });
    if (!response.ok) {
      return { veri: null, ok: false, durum: response.status, agHatasi: false };
    }
    const json = (await response.json()) as T;
    return { veri: json, ok: true, durum: response.status, agHatasi: false };
  } catch {
    return { veri: null, ok: false, agHatasi: true };
  } finally {
    clearTimeout(timer);
  }
}

async function ingilizceyiTurkceyeCevir(metin?: string): Promise<string | undefined> {
  if (!metin) return undefined;
  const kisaltilmis = metinKisalt(metin, 380);
  if (!kisaltilmis) return undefined;

  const url = `${MYMEMORY_TRANSLATE_URL}?q=${encodeURIComponent(kisaltilmis)}&langpair=en|tr`;
  const sonuc = await fetchJsonZamanAsimli<MyMemoryResponse>(url, 5500);
  const ceviri = sonuc.veri?.responseData?.translatedText?.trim();
  if (
    sonuc.ok &&
    ceviri &&
    !ceviri.toUpperCase().includes('MYMEMORY WARNING') &&
    ceviri.toLowerCase() !== kisaltilmis.toLowerCase()
  ) {
    return ceviri;
  }
  return undefined;
}

async function trWikiOzetiGetir(terim: string): Promise<string | undefined> {
  const ilk = terim.trim().split(/[\s,+;/]+/)[0];
  if (!ilk || ilk.length < 3) return undefined;

  const sonuc = await fetchJsonZamanAsimli<WikiSummaryResponse>(
    `${WIKI_TR_SUMMARY_URL}/${encodeURIComponent(ilk)}`,
    5000,
    { 'User-Agent': 'AhirTakip/1.0' }
  );
  if (sonuc.ok && sonuc.veri?.extract && sonuc.veri.type !== 'disambiguation') {
    return metinKisalt(sonuc.veri.extract, 320);
  }
  return undefined;
}

async function trIsimListesiniYukle(): Promise<{
  harita: Map<string, string> | null;
  agHatasi: boolean;
}> {
  if (trIsimHaritasi) {
    return { harita: trIsimHaritasi, agHatasi: false };
  }

  if (!trIsimYuklemePromise) {
    trIsimYuklemePromise = (async () => {
      const sonuc = await fetchJsonZamanAsimli<Record<string, string>>(
        TR_TUM_ILAC_ISIMLERI_URL,
        15000
      );
      if (!sonuc.ok || !sonuc.veri || typeof sonuc.veri !== 'object') {
        trIsimYuklemePromise = null;
        throw new Error('TR_NAMES_LOAD_FAILED');
      }

      const yeniHarita = new Map<string, string>();
      for (const [gtin, ad] of Object.entries(sonuc.veri)) {
        if (gtin && typeof ad === 'string' && ad.trim()) {
          yeniHarita.set(gtin, ad.trim());
        }
      }
      trIsimHaritasi = yeniHarita;
      return yeniHarita;
    })();
  }

  try {
    const harita = await trIsimYuklemePromise;
    return { harita, agHatasi: false };
  } catch {
    trIsimYuklemePromise = null;
    return { harita: null, agHatasi: true };
  }
}

function trKaydiniCevir(
  ham: RawTrIlacKaydi
): { kayit: IlacKatalogKaydi; atcKodu?: string; kategori1?: string } | null {
  const bilgi = ham['İlaç Bilgisi'];
  if (!bilgi || bilgi.Barkod === undefined || bilgi.Barkod === null) return null;

  const barkod = String(bilgi.Barkod).trim();
  const ilacAdi = bilgi['İlaç Adı']?.trim();
  if (!barkod || !ilacAdi) return null;

  const satici = ham['Satıcı Bilgisi'];
  const kat = ham['Kategori Bilgisi'];
  const kategoriler = [kat?.Category_1, kat?.Category_2, kat?.Category_3]
    .filter((k): k is string => Boolean(k && k.trim()))
    .join(' / ');

  const etkenMadde = bilgi.Active_Ingredient?.trim() || 'Belirtilmedi';
  const kullanimYolu = bilgi.Kullanım_Yolu?.trim();
  const receteTuru = satici?.['Reçete Türü']?.trim();
  const firmaAdi = satici?.['Firma Adı']?.trim();
  const durum = satici?.Durumu?.trim();
  const atcKodu = bilgi['ATC Kodu']?.trim();
  const kategori1 = kat?.Category_1?.trim();

  const rehber = atcVeKategoriBilgisiGetir(atcKodu, kategori1);

  const ustBilgiler: string[] = [];
  if (kategoriler) ustBilgiler.push(`Sınıf: ${kategoriler}.`);
  if (kullanimYolu) ustBilgiler.push(`Kullanım yolu: ${kullanimYolu}.`);
  if (receteTuru) ustBilgiler.push(`Reçete türü: ${receteTuru}.`);

  const kayit: IlacKatalogKaydi = {
    barkod,
    ilacAdi,
    etkenMadde,
    kategori: kategori1 || 'TİTCK Kayıtlı İlaç',
    kullanimAlani: [rehber.yararlar, ustBilgiler.join(' ')].filter(Boolean).join('\n'),
    yanEtkilerVeUyarilar: `${rehber.zararlarVeUyarilar}\n\nNot: TİTCK beşeri ilaç kaydıdır; hayvanlarda kullanmadan önce veteriner hekime danışın.`,
    etArinmaSuresi: 'Belirtilmedi (veteriner hekime danışınız)',
    sutArinmaSuresi: 'Belirtilmedi (veteriner hekime danışınız)',
    kontrendikasyonlar: rehber.kontrendikasyonlar,
    kaynak: 'api',
    kaynakAdi: 'TİTCK (Çevrimiçi)',
  };

  if (firmaAdi) kayit.firmaAdi = firmaAdi;
  if (receteTuru) kayit.receteTuru = receteTuru;
  if (kullanimYolu) kayit.kullanimYolu = kullanimYolu;
  if (durum) kayit.durum = durum;

  return { kayit, atcKodu, kategori1 };
}

async function trDetayVeritabaniniYukle(): Promise<{
  indeks: TrIlacIndeksi | null;
  agHatasi: boolean;
}> {
  if (trDetayIndeksi) {
    return { indeks: trDetayIndeksi, agHatasi: false };
  }

  if (!trDetayYuklemePromise) {
    trDetayYuklemePromise = (async () => {
      const sonuc = await fetchJsonZamanAsimli<RawTrIlacKaydi[]>(
        TR_ILAC_DETAY_DB_URL,
        22000
      );
      if (!sonuc.ok || !Array.isArray(sonuc.veri)) {
        trDetayYuklemePromise = null;
        throw new Error('TR_DETAIL_LOAD_FAILED');
      }

      const barkodaGore = new Map<
        string,
        { kayit: IlacKatalogKaydi; atcKodu?: string; kategori1?: string }
      >();
      const ilkKelimeyeGore = new Map<
        string,
        { kayit: IlacKatalogKaydi; atcKodu?: string; kategori1?: string }
      >();

      for (const ham of sonuc.veri) {
        const entry = trKaydiniCevir(ham);
        if (!entry) continue;
        barkodaGore.set(entry.kayit.barkod, entry);

        const ilk = markaIlkKelimesi(entry.kayit.ilacAdi);
        if (ilk.length >= 3 && !ilkKelimeyeGore.has(ilk)) {
          ilkKelimeyeGore.set(ilk, entry);
        }
      }

      const indeks: TrIlacIndeksi = { barkodaGore, ilkKelimeyeGore };
      trDetayIndeksi = indeks;
      return indeks;
    })();
  }

  try {
    const indeks = await trDetayYuklemePromise;
    return { indeks, agHatasi: false };
  } catch {
    trDetayYuklemePromise = null;
    return { indeks: null, agHatasi: true };
  }
}

async function openFdaBilgisiGetir(sorguMetni: string): Promise<OpenFdaBilgisi | null> {
  const anahtarKelime = ilkAramaTerimi(sorguMetni).replace(/[^a-zA-Z0-9-]/g, '');
  if (anahtarKelime.length < 3) return null;

  const encoded = encodeURIComponent(anahtarKelime);
  const labelUrl = `${OPEN_FDA_LABEL_URL}?search=openfda.generic_name:${encoded}+OR+openfda.brand_name:${encoded}&limit=1`;
  const vetUrl = `${OPEN_FDA_VET_EVENT_URL}?search=drug.active_ingredients.name:${encoded}&limit=1`;

  const [labelSonuc, vetSonuc] = await Promise.all([
    fetchJsonZamanAsimli<OpenFdaLabelResponse>(labelUrl, 10000),
    fetchJsonZamanAsimli<OpenFdaVetEventResponse>(vetUrl, 7000),
  ]);

  const ilkLabel = labelSonuc.veri?.results?.[0];
  const vetTepkiler = (vetSonuc.veri?.results?.[0]?.reaction ?? [])
    .map((r) => r.veddra_term_name?.trim())
    .filter((t): t is string => Boolean(t))
    .slice(0, 5);

  if (!ilkLabel && vetTepkiler.length === 0) return null;

  const info: OpenFdaBilgisi = {};
  if (ilkLabel) {
    info.kullanimAlani = metinKisalt(ilkLabel.indications_and_usage?.join(' '), 300);
    info.uyarilar = metinKisalt(
      (ilkLabel.warnings_and_cautions ?? ilkLabel.warnings)?.join(' '),
      280
    );
    info.yanEtkiler = metinKisalt(ilkLabel.adverse_reactions?.join(' '), 280);
    info.kontrendikasyonlar = metinKisalt(ilkLabel.contraindications?.join(' '), 240);
    info.brandName = ilkLabel.openfda?.brand_name?.[0];
    info.genericName = ilkLabel.openfda?.generic_name?.[0];
    info.manufacturerName = ilkLabel.openfda?.manufacturer_name?.[0];
  }
  if (vetTepkiler.length > 0) {
    info.veterinerTepkiler = vetTepkiler;
  }

  return info;
}

export async function ilaciOpenFdaIleZenginlestir(
  ilac: IlacKatalogKaydi
): Promise<IlacKatalogKaydi> {
  const aramaTerimi =
    ilac.etkenMadde && ilac.etkenMadde !== 'Belirtilmedi'
      ? ilac.etkenMadde
      : ilac.ilacAdi;

  const [fda, wikiOzet] = await Promise.all([
    openFdaBilgisiGetir(aramaTerimi),
    ilac.etkenMadde && ilac.etkenMadde !== 'Belirtilmedi'
      ? trWikiOzetiGetir(ilac.etkenMadde)
      : Promise.resolve(undefined),
  ]);

  if (!fda && !wikiOzet) return ilac;

  const guncel: IlacKatalogKaydi = { ...ilac };

  if (fda) {
    const [kullanimTr, yanEtkiTr, uyariTr, kontrendikasyonTr] = await Promise.all([
      ingilizceyiTurkceyeCevir(fda.kullanimAlani),
      ingilizceyiTurkceyeCevir(fda.yanEtkiler),
      ingilizceyiTurkceyeCevir(fda.uyarilar),
      ingilizceyiTurkceyeCevir(fda.kontrendikasyonlar),
    ]);

    if (guncel.etkenMadde === 'Belirtilmedi' && fda.genericName) {
      guncel.etkenMadde = fda.genericName;
    }
    if (!guncel.firmaAdi && fda.manufacturerName) {
      guncel.firmaAdi = fda.manufacturerName;
    }

    const yararParcalari: string[] = [ilac.kullanimAlani];
    if (wikiOzet) yararParcalari.push(`Türkçe özet: ${wikiOzet}`);
    if (kullanimTr || fda.kullanimAlani) {
      yararParcalari.push(`Detay (OpenFDA): ${kullanimTr ?? fda.kullanimAlani}`);
    }
    guncel.kullanimAlani = yararParcalari.join('\n\n');

    const riskParcalari: string[] = [ilac.yanEtkilerVeUyarilar];
    if (yanEtkiTr || fda.yanEtkiler) {
      riskParcalari.push(`Yan etkiler (OpenFDA): ${yanEtkiTr ?? fda.yanEtkiler}`);
    }
    if (uyariTr || fda.uyarilar) {
      riskParcalari.push(`Uyarılar (OpenFDA): ${uyariTr ?? fda.uyarilar}`);
    }
    if (fda.veterinerTepkiler?.length) {
      riskParcalari.push(
        `Veteriner bildirimleri (OpenFDA): ${fda.veterinerTepkiler.join(', ')}`
      );
    }
    guncel.yanEtkilerVeUyarilar = riskParcalari.join('\n\n');

    if (kontrendikasyonTr || fda.kontrendikasyonlar) {
      guncel.kontrendikasyonlar = `${ilac.kontrendikasyonlar}\nDetay (OpenFDA): ${
        kontrendikasyonTr ?? fda.kontrendikasyonlar
      }`;
    }

    if (ilac.kaynakAdi && !ilac.kaynakAdi.includes('OpenFDA')) {
      guncel.kaynakAdi = `${ilac.kaynakAdi} + OpenFDA`;
    }
  } else if (wikiOzet) {
    guncel.kullanimAlani = `${ilac.kullanimAlani}\n\nTürkçe özet: ${wikiOzet}`;
  }

  return guncel;
}

async function openFactsSorgula(
  baseUrl: string,
  kaynakEtiketi: string,
  barkod: string
): Promise<{ ilac: IlacKatalogKaydi | null; agHatasi: boolean }> {
  const sonuc = await fetchJsonZamanAsimli<OpenFactsProductResponse>(
    `${baseUrl}/${encodeURIComponent(barkod)}.json`,
    8000
  );

  if (sonuc.agHatasi) return { ilac: null, agHatasi: true };
  if (!sonuc.ok || !sonuc.veri?.product) return { ilac: null, agHatasi: false };

  const statusNum = Number(sonuc.veri.status);
  if (statusNum === 0) return { ilac: null, agHatasi: false };

  const p = sonuc.veri.product;
  const urunAdi =
    p.product_name_tr?.trim() ||
    p.product_name?.trim() ||
    p.generic_name?.trim();
  if (!urunAdi) return { ilac: null, agHatasi: false };

  const icerik = p.ingredients_text_tr?.trim() || p.ingredients_text?.trim();
  const kategori = p.categories?.split(',')[0]?.trim() || 'Çevrimiçi Ürün Kaydı';
  const firma = p.brands?.trim();

  const kayit: IlacKatalogKaydi = {
    barkod,
    ilacAdi: p.quantity ? `${urunAdi} (${p.quantity})` : urunAdi,
    etkenMadde: metinKisalt(icerik, 120) || 'Belirtilmedi',
    kategori,
    kullanimAlani:
      p.generic_name?.trim() ||
      p.categories?.trim() ||
      `${kaynakEtiketi} üzerinden bulunan ürün kaydı.`,
    yanEtkilerVeUyarilar:
      p.warnings?.trim() ||
      (p.allergens?.trim() ? `Alerjen/uyarı: ${p.allergens.trim()}` : '') ||
      'Bu kaynakta ayrıntılı yan etki / prospektüs bilgisi yer almıyor. Hayvanlara uygulamadan önce ürün etiketini ve veteriner hekim onayını kontrol edin.',
    etArinmaSuresi: 'Belirtilmedi (prospektüsü kontrol ediniz)',
    sutArinmaSuresi: 'Belirtilmedi (prospektüsü kontrol ediniz)',
    kontrendikasyonlar: 'Ürün etiketi ve veteriner hekim görüşü gereklidir.',
    kaynak: 'api',
    kaynakAdi: kaynakEtiketi,
  };

  if (firma) kayit.firmaAdi = firma;
  return { ilac: kayit, agHatasi: false };
}

async function upcItemDbSorgula(
  barkod: string
): Promise<{ ilac: IlacKatalogKaydi | null; agHatasi: boolean }> {
  const sonuc = await fetchJsonZamanAsimli<UpcItemDbResponse>(
    `${UPC_ITEM_DB_URL}?upc=${encodeURIComponent(barkod)}`,
    8000
  );

  if (sonuc.agHatasi) return { ilac: null, agHatasi: true };
  if (!sonuc.ok || !sonuc.veri?.items?.length) {
    return { ilac: null, agHatasi: false };
  }

  const item = sonuc.veri.items[0];
  const baslik = item.title?.trim();
  if (!baslik) return { ilac: null, agHatasi: false };

  const kayit: IlacKatalogKaydi = {
    barkod,
    ilacAdi: baslik,
    etkenMadde: item.brand?.trim() || 'Belirtilmedi',
    kategori: item.category?.trim() || 'UPCitemdb Ürün Kaydı',
    kullanimAlani:
      metinKisalt(item.description, 320) ||
      `${item.category?.trim() || 'Genel ürün'} kaydı (UPCitemdb).`,
    yanEtkilerVeUyarilar:
      'UPCitemdb genel ürün dizininde yan etki ve prospektüs verisi bulunmayabilir. İlaç kullanımında etiket ve veteriner hekime danışın.',
    etArinmaSuresi: 'Belirtilmedi (prospektüsü kontrol ediniz)',
    sutArinmaSuresi: 'Belirtilmedi (prospektüsü kontrol ediniz)',
    kontrendikasyonlar: 'Ürün etiketi ve veteriner hekim görüşü gereklidir.',
    kaynak: 'api',
    kaynakAdi: 'UPCitemdb (Çevrimiçi)',
  };

  if (item.brand?.trim()) kayit.firmaAdi = item.brand.trim();
  return { ilac: kayit, agHatasi: false };
}

export async function cevrimiciBarkodSorgula(
  hamBarkod: string
): Promise<ApiAramaSonucu> {
  const adaylar = barkodAdaylariOlustur(hamBarkod);
  const anaBarkod = gs1BarkodCozumle(hamBarkod);
  const denenenKaynaklar: string[] = [];
  let toplamAgHatasi = 0;
  let toplamIstek = 0;

  if (!anaBarkod) {
    return { ilac: null, agHatasi: false, denenenKaynaklar };
  }

  // 1) Türkiye barkodu (868 / 869) ise önce 29.744 AKTİF + PASİF TİTCK listesinde ara (~2 MB)
  const turkiyeBarkoduMu = adaylar.some(
    (a) =>
      a.startsWith('868') ||
      a.startsWith('869') ||
      a.startsWith('0868') ||
      a.startsWith('0869')
  );

  if (turkiyeBarkoduMu) {
    denenenKaynaklar.push('TİTCK (Aktif+Pasif 29.700+)');
    toplamIstek += 1;

    const isimSonuc = await trIsimListesiniYukle();
    let bulunanAd: string | null = null;

    if (isimSonuc.agHatasi || !isimSonuc.harita) {
      toplamAgHatasi += 1;
    } else {
      for (const aday of adaylar) {
        const gtin = gtin14Yap(aday);
        if (gtin && isimSonuc.harita.has(gtin)) {
          bulunanAd = isimSonuc.harita.get(gtin) ?? null;
          break;
        }
      }
    }

    // TİTCK detay veritabanından (ilaclardb) tam eşleşme veya aynı marka/ürün adıyla ATC + etken madde çek
    denenenKaynaklar.push('TİTCK / ilaclardb');
    toplamIstek += 1;
    const detaySonuc = await trDetayVeritabaniniYukle();
    if (detaySonuc.agHatasi || !detaySonuc.indeks) {
      toplamAgHatasi += 1;
    } else {
      // 1a) Tam barkod eşleşmesi
      for (const aday of adaylar) {
        const tam = detaySonuc.indeks.barkodaGore.get(aday);
        if (tam) {
          const zengin = await ilaciOpenFdaIleZenginlestir(tam.kayit);
          return { ilac: zengin, agHatasi: false, denenenKaynaklar };
        }
      }

      // 1b) Pasif/farklı ambalaj ise ürün adının ilk kelimesiyle (örn. RELPAX) ATC + etken madde eşleştir
      if (bulunanAd) {
        const anahtar = markaIlkKelimesi(bulunanAd);
        const eslesenMarka =
          anahtar.length >= 3 ? detaySonuc.indeks.ilkKelimeyeGore.get(anahtar) : undefined;

        if (eslesenMarka) {
          const birlesik: IlacKatalogKaydi = {
            ...eslesenMarka.kayit,
            barkod: anaBarkod,
            ilacAdi: bulunanAd,
            durum: 'TİTCK Liste (Aktif/Pasif Ambalaj)',
            kaynakAdi: 'TİTCK (Aktif+Pasif) + ilaclardb',
          };
          const zengin = await ilaciOpenFdaIleZenginlestir(birlesik);
          return { ilac: zengin, agHatasi: false, denenenKaynaklar };
        }
      }
    }

    // 1c) Yalnızca names.json'da bulunduysa (ilaclardb'de hiç yoksa) yine de OpenFDA + Wikipedia TR ile doldur!
    if (bulunanAd) {
      const temel: IlacKatalogKaydi = {
        barkod: anaBarkod,
        ilacAdi: bulunanAd,
        etkenMadde: 'Belirtilmedi',
        kategori: 'TİTCK Kayıtlı İlaç',
        kullanimAlani:
          'TİTCK ruhsatlı / SKRS ilaç listesinde bulundu. Detaylı kullanım amacı için aşağıdaki OpenFDA özetini veya ürün prospektüsünü kontrol edin.',
        yanEtkilerVeUyarilar:
          'Bu ilaç TİTCK beşeri ilaç listesinde kayıtlıdır. Olası yan etkiler ve hayvanlarda kullanım için mutlaka veteriner hekime danışın.',
        etArinmaSuresi: 'Belirtilmedi (veteriner hekime danışınız)',
        sutArinmaSuresi: 'Belirtilmedi (veteriner hekime danışınız)',
        kontrendikasyonlar: 'Prospektüs ve veteriner hekim onayı gereklidir.',
        kaynak: 'api',
        kaynakAdi: 'TİTCK (Aktif+Pasif)',
      };
      const zengin = await ilaciOpenFdaIleZenginlestir(temel);
      return { ilac: zengin, agHatasi: false, denenenKaynaklar };
    }
  }

  // 2) Uluslararası açık barkod API'lerini paralel sorgula
  denenenKaynaklar.push(
    'Open Products Facts',
    'Open Food Facts',
    'Open Beauty Facts',
    'UPCitemdb'
  );
  toplamIstek += 4;

  const sonuclar = await Promise.all([
    openFactsSorgula(OPEN_PRODUCTS_FACTS_URL, 'Open Products Facts (Çevrimiçi)', anaBarkod),
    openFactsSorgula(OPEN_FOOD_FACTS_URL, 'Open Food Facts (Çevrimiçi)', anaBarkod),
    openFactsSorgula(OPEN_BEAUTY_FACTS_URL, 'Open Beauty Facts (Çevrimiçi)', anaBarkod),
    upcItemDbSorgula(anaBarkod),
  ]);

  for (const s of sonuclar) {
    if (s.agHatasi) toplamAgHatasi += 1;
    if (s.ilac) {
      return { ilac: s.ilac, agHatasi: false, denenenKaynaklar };
    }
  }

  return {
    ilac: null,
    agHatasi: toplamIstek > 0 && toplamAgHatasi === toplamIstek,
    denenenKaynaklar,
  };
}

export async function cevrimiciIlacAra(sorgu: string): Promise<{
  sonuclar: IlacKatalogKaydi[];
  agHatasi: boolean;
}> {
  const q = sorgu.trim();
  if (q.length < 2) return { sonuclar: [], agHatasi: false };

  const kucukQ = q.toLocaleLowerCase('tr-TR');
  const sonuclar: IlacKatalogKaydi[] = [];
  const gorulen = new Set<string>();
  let hataSayisi = 0;

  // 1) TİTCK detay veritabanı (etken madde + ATC rehberi dahil)
  const detaySonuc = await trDetayVeritabaniniYukle();
  if (detaySonuc.agHatasi || !detaySonuc.indeks) {
    hataSayisi += 1;
  } else {
    for (const entry of detaySonuc.indeks.barkodaGore.values()) {
      const ilac = entry.kayit;
      const eslesir =
        ilac.ilacAdi.toLocaleLowerCase('tr-TR').includes(kucukQ) ||
        ilac.etkenMadde.toLocaleLowerCase('tr-TR').includes(kucukQ) ||
        ilac.barkod.includes(kucukQ);
      if (eslesir && !gorulen.has(ilac.barkod)) {
        gorulen.add(ilac.barkod);
        sonuclar.push(ilac);
        if (sonuclar.length >= 10) break;
      }
    }
  }

  // 2) TİTCK 29.744 (aktif + pasif) isim listesinde de ara
  if (sonuclar.length < 12) {
    const isimSonuc = await trIsimListesiniYukle();
    if (!isimSonuc.agHatasi && isimSonuc.harita) {
      for (const [gtin, ad] of isimSonuc.harita.entries()) {
        const barkod = gtin.startsWith('0') ? gtin.slice(1) : gtin;
        if (gorulen.has(barkod)) continue;
        if (ad.toLocaleLowerCase('tr-TR').includes(kucukQ) || barkod.includes(kucukQ)) {
          gorulen.add(barkod);
          sonuclar.push({
            barkod,
            ilacAdi: ad,
            etkenMadde: 'Belirtilmedi',
            kategori: 'TİTCK (Aktif+Pasif)',
            kullanimAlani:
              'TİTCK ruhsatlı/SKRS listesinde bulundu. Detaylar için ilacı seçin.',
            yanEtkilerVeUyarilar:
              'Seçtiğinizde OpenFDA uyarı ve yan etki bilgileri otomatik sorgulanacaktır.',
            etArinmaSuresi: 'Belirtilmedi (veteriner hekime danışınız)',
            sutArinmaSuresi: 'Belirtilmedi (veteriner hekime danışınız)',
            kontrendikasyonlar: 'Prospektüs ve veteriner hekim onayı gereklidir.',
            kaynak: 'api',
            kaynakAdi: 'TİTCK (Aktif+Pasif)',
          });
          if (sonuclar.length >= 12) break;
        }
      }
    }
  }

  // 3) OpenFDA'da ara
  const fda = await openFdaBilgisiGetir(q);
  if (fda && (fda.brandName || fda.genericName)) {
    const ad = fda.brandName || fda.genericName || q;
    const key = `fda-${ad.toLowerCase()}`;
    if (!gorulen.has(key)) {
      const [kullanimTr, yanEtkiTr, uyariTr, kontrendikasyonTr] = await Promise.all([
        ingilizceyiTurkceyeCevir(fda.kullanimAlani),
        ingilizceyiTurkceyeCevir(fda.yanEtkiler),
        ingilizceyiTurkceyeCevir(fda.uyarilar),
        ingilizceyiTurkceyeCevir(fda.kontrendikasyonlar),
      ]);

      const riskParcalari: string[] = [];
      if (yanEtkiTr || fda.yanEtkiler) {
        riskParcalari.push(`Yan etkiler: ${yanEtkiTr ?? fda.yanEtkiler}`);
      }
      if (uyariTr || fda.uyarilar) {
        riskParcalari.push(`Uyarılar: ${uyariTr ?? fda.uyarilar}`);
      }
      if (fda.veterinerTepkiler?.length) {
        riskParcalari.push(
          `Veteriner bildirimleri (OpenFDA): ${fda.veterinerTepkiler.join(', ')}`
        );
      }

      sonuclar.push({
        barkod: key,
        ilacAdi: ad,
        etkenMadde: fda.genericName || 'Belirtilmedi',
        kategori: 'OpenFDA İlaç Kaydı',
        kullanimAlani:
          kullanimTr ?? fda.kullanimAlani ?? 'OpenFDA üzerinden getirilen ilaç kaydı.',
        yanEtkilerVeUyarilar:
          riskParcalari.join('\n\n') ||
          'Detaylı uyarı için prospektüsü kontrol edin ve veteriner hekime danışın.',
        etArinmaSuresi: 'Belirtilmedi (prospektüsü kontrol ediniz)',
        sutArinmaSuresi: 'Belirtilmedi (prospektüsü kontrol ediniz)',
        kontrendikasyonlar:
          kontrendikasyonTr ??
          fda.kontrendikasyonlar ??
          'Veteriner hekim onayı gereklidir.',
        kaynak: 'api',
        kaynakAdi: 'OpenFDA (Çevrimiçi)',
        ...(fda.manufacturerName ? { firmaAdi: fda.manufacturerName } : {}),
      });
    }
  } else if (detaySonuc.agHatasi) {
    hataSayisi += 1;
  }

  return {
    sonuclar,
    agHatasi: sonuclar.length === 0 && hataSayisi >= 2,
  };
}
