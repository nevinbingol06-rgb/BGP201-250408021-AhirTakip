import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Linking,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Camera } from 'expo-camera';
import { IlacKatalogKaydi } from '../data/ilacKatalogu';
import {
  ilacBarkodFirestoreKaydet,
  ilacBarkodlariniGetir,
} from '../services/firestoreService';
import {
  cevrimiciBarkodSorgula,
  cevrimiciIlacAra,
  ilaciOpenFdaIleZenginlestir,
} from '../services/ilacApiService';
import {
  barkodGecerliMi,
  barkodTemizle,
  barkodTipiEtiketi,
  gs1BarkodCozumle,
  ilacAra,
  IlacBarkodKaydi,
  ilacBilgisiBul,
  manuelBarkodKaydet,
} from '../services/ilacBarkodService';
import { BarkodTarayiciModal } from './BarkodTarayiciModal';

interface Props {
  koyuTema: boolean;
  userId?: string;
}

export const IlacBarkodPaneli: React.FC<Props> = ({ koyuTema, userId }) => {
  const sorguSayacRef = useRef(0);
  const sonKapatmaZamaniRef = useRef(0);

  const [tarayiciAcik, setTarayiciAcik] = useState(false);
  const [izinReddedildi, setIzinReddedildi] = useState(false);

  const [barkodKodu, setBarkodKodu] = useState('');
  const [barkodSayisi, setBarkodSayisi] = useState('1');
  const [ilacAdi, setIlacAdi] = useState('');

  const [sonTarananBarkod, setSonTarananBarkod] = useState<string | null>(null);
  const [sonBarkodTipi, setSonBarkodTipi] = useState<string | undefined>(undefined);
  const [bulunanIlac, setBulunanIlac] = useState<IlacKatalogKaydi | null>(null);
  const [kayitBulunamadi, setKayitBulunamadi] = useState(false);
  const [apiSorgulaniyor, setApiSorgulaniyor] = useState(false);
  const [apiAgHatasi, setApiAgHatasi] = useState(false);
  const [denenenKaynaklar, setDenenenKaynaklar] = useState<string[]>([]);

  const [manuelAramaAcik, setManuelAramaAcik] = useState(false);
  const [aramaSorgusu, setAramaSorgusu] = useState('');
  const [cevrimiciAramaSonuclari, setCevrimiciAramaSonuclari] = useState<IlacKatalogKaydi[]>([]);
  const [cevrimiciAraniyor, setCevrimiciAraniyor] = useState(false);
  const [cevrimiciAramaMesaji, setCevrimiciAramaMesaji] = useState<string | null>(null);

  const [notFormuAcik, setNotFormuAcik] = useState(false);
  const [notKullanimAlani, setNotKullanimAlani] = useState('');
  const [notYanEtkiler, setNotYanEtkiler] = useState('');
  const [notEtArinma, setNotEtArinma] = useState('');
  const [notSutArinma, setNotSutArinma] = useState('');
  const [notKontrendikasyon, setNotKontrendikasyon] = useState('');

  const [hataMesaji, setHataMesaji] = useState<string | null>(null);
  const [bilgiMesaji, setBilgiMesaji] = useState<string | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [kaydediliyor, setKaydediliyor] = useState(false);
  const [kayitlar, setKayitlar] = useState<IlacBarkodKaydi[]>([]);

  useEffect(() => {
    let aktif = true;
    if (!userId) return;

    const kayitlariYukle = async () => {
      setYukleniyor(true);
      try {
        const bulutKayitlari = await ilacBarkodlariniGetir(userId);
        if (aktif) {
          setKayitlar(bulutKayitlari);
        }
      } catch {
        // Çevrimdışı veya yetki hatasında panel yerel modda çalışmaya devam eder.
      } finally {
        if (aktif) {
          setYukleniyor(false);
        }
      }
    };

    void kayitlariYukle();
    return () => {
      aktif = false;
    };
  }, [userId]);

  const yerelAramaSonuclari = useMemo(
    () => ilacAra(aramaSorgusu, kayitlar),
    [aramaSorgusu, kayitlar]
  );

  const gosterilenAramaSonuclari = useMemo(() => {
    const gorulen = new Set<string>();
    const birlesik: IlacKatalogKaydi[] = [];
    for (const ilac of [...yerelAramaSonuclari, ...cevrimiciAramaSonuclari]) {
      const anahtar = `${ilac.kaynak}-${ilac.barkod}`;
      if (!gorulen.has(anahtar)) {
        gorulen.add(anahtar);
        birlesik.push(ilac);
      }
    }
    return birlesik;
  }, [yerelAramaSonuclari, cevrimiciAramaSonuclari]);

  const ayarlaraYonlendir = () => {
    void Linking.openSettings();
  };

  const kameraIzinReddiUyarisi = (tekrarSorulabilirMi: boolean) => {
    const mesaj = tekrarSorulabilirMi
      ? 'İlaç barkodlarını okuyabilmek için kamera erişimi gereklidir. İzin vermek için tekrar deneyebilir veya cihaz ayarlarını açabilirsiniz.'
      : 'Kamera izni reddedildi. Barkod okuma özelliğini kullanmak için cihaz ayarlarından bu uygulamaya kamera izni verin.';

    Alert.alert('Kamera İzni Gerekli', mesaj, [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Ayarları Aç', onPress: ayarlaraYonlendir },
    ]);
  };

  const handleKameraAc = async () => {
    setHataMesaji(null);
    setBilgiMesaji(null);

    try {
      const mevcutIzin = await Camera.getCameraPermissionsAsync();
      let izinSonucu = mevcutIzin;

      if (!mevcutIzin.granted) {
        izinSonucu = await Camera.requestCameraPermissionsAsync();
      }

      if (!izinSonucu.granted) {
        setIzinReddedildi(true);
        kameraIzinReddiUyarisi(izinSonucu.canAskAgain);
        return;
      }

      setIzinReddedildi(false);

      // iOS AVFoundation kamera oturumunun tamamen serbest kalması için kısa bekleme
      const gecenMs = Date.now() - sonKapatmaZamaniRef.current;
      if (gecenMs < 350) {
        setTimeout(() => setTarayiciAcik(true), 350 - gecenMs);
      } else {
        setTarayiciAcik(true);
      }
    } catch (err) {
      const detay = err instanceof Error && err.message ? `\n(${err.message})` : '';
      Alert.alert(
        'Kamera Açılamadı',
        `Kamera izni kontrol edilirken bir sorun oluştu. Lütfen tekrar deneyin.${detay}`
      );
    }
  };

  const barkodSorgula = async (
    hamBarkod: string,
    tip?: string,
    mevcutKayitlar: ReadonlyArray<IlacBarkodKaydi> = kayitlar
  ) => {
    setHataMesaji(null);
    setBilgiMesaji(null);
    setApiAgHatasi(false);
    setDenenenKaynaklar([]);
    setCevrimiciAramaSonuclari([]);
    setCevrimiciAramaMesaji(null);

    const temizHam = barkodTemizle(hamBarkod);
    if (!barkodGecerliMi(temizHam)) {
      setHataMesaji('Lütfen geçerli bir ilaç barkodu girin veya okutun (en az 4 karakter).');
      return;
    }

    const aktifSorguId = ++sorguSayacRef.current;
    const cozumlenen = gs1BarkodCozumle(temizHam);
    setBarkodKodu(cozumlenen);
    setSonTarananBarkod(cozumlenen);
    setSonBarkodTipi(tip);

    // 1) Önce yerel katalog ve kullanıcının kaydettiği notlara bak (anında)
    const yerelEslesme = ilacBilgisiBul(temizHam, mevcutKayitlar);
    if (yerelEslesme) {
      setApiSorgulaniyor(false);
      setBulunanIlac(yerelEslesme);
      setIlacAdi(yerelEslesme.ilacAdi);
      setKayitBulunamadi(false);
      setManuelAramaAcik(false);
      setNotFormuAcik(false);
      setBilgiMesaji(
        `${barkodTipiEtiketi(tip)} barkod bulundu: ${yerelEslesme.ilacAdi}`
      );
      return;
    }

    // 2) Yerelde yoksa çevrimiçi API'lerde (TİTCK, OpenFDA, Open Products/Food/Beauty Facts, UPCitemdb) ara
    setBulunanIlac(null);
    setKayitBulunamadi(false);
    setApiSorgulaniyor(true);

    try {
      const apiSonuc = await cevrimiciBarkodSorgula(temizHam);
      if (aktifSorguId !== sorguSayacRef.current) return;

      setDenenenKaynaklar(apiSonuc.denenenKaynaklar);
      setApiAgHatasi(apiSonuc.agHatasi);

      if (apiSonuc.ilac) {
        setBulunanIlac(apiSonuc.ilac);
        setIlacAdi(apiSonuc.ilac.ilacAdi);
        setKayitBulunamadi(false);
        setManuelAramaAcik(false);
        setNotFormuAcik(false);
        setBilgiMesaji(
          `Çevrimiçi API'den bulundu (${apiSonuc.ilac.kaynakAdi ?? 'API'}): ${apiSonuc.ilac.ilacAdi}`
        );
      } else {
        setBulunanIlac(null);
        setKayitBulunamadi(true);
        setAramaSorgusu('');
        setNotKullanimAlani('');
        setNotYanEtkiler('');
        setNotEtArinma('');
        setNotSutArinma('');
        setNotKontrendikasyon('');
      }
    } finally {
      if (aktifSorguId === sorguSayacRef.current) {
        setApiSorgulaniyor(false);
      }
    }
  };

  const handleTarayiciKapat = () => {
    sonKapatmaZamaniRef.current = Date.now();
    setTarayiciAcik(false);
  };

  const handleBarkodOkundu = ({ data, type }: { data: string; type: string }) => {
    sonKapatmaZamaniRef.current = Date.now();
    setTarayiciAcik(false);
    void barkodSorgula(data, type);
  };

  const handleCevrimiciAra = async () => {
    const q = aramaSorgusu.trim();
    if (q.length < 2) {
      setCevrimiciAramaMesaji('Çevrimiçi arama için en az 2 karakter yazın.');
      return;
    }

    setCevrimiciAraniyor(true);
    setCevrimiciAramaMesaji(null);
    try {
      const sonuc = await cevrimiciIlacAra(q);
      setCevrimiciAramaSonuclari(sonuc.sonuclar);
      if (sonuc.agHatasi) {
        setCevrimiciAramaMesaji(
          'Çevrimiçi API bağlantısı kurulamadı. İnternet bağlantınızı kontrol edin.'
        );
      } else if (sonuc.sonuclar.length === 0) {
        setCevrimiciAramaMesaji(
          `"${q}" için TİTCK (aktif liste) ve OpenFDA'da sonuç bulunamadı.`
        );
      } else {
        setCevrimiciAramaMesaji(
          `${sonuc.sonuclar.length} çevrimiçi kayıt getirildi.`
        );
      }
    } finally {
      setCevrimiciAraniyor(false);
    }
  };

  const handleAramadanIlacSec = async (ilac: IlacKatalogKaydi) => {
    setBulunanIlac(ilac);
    setKayitBulunamadi(false);
    setManuelAramaAcik(false);
    setNotFormuAcik(false);
    if (!ilac.barkod.startsWith('fda-')) {
      setBarkodKodu(ilac.barkod);
      setSonTarananBarkod(ilac.barkod);
    }
    setIlacAdi(ilac.ilacAdi);
    setBilgiMesaji(`Seçildi: ${ilac.ilacAdi}`);

    // Çevrimiçi TİTCK kaydına henüz OpenFDA uyarısı eklenmediyse arka planda zenginleştir
    if (
      ilac.kaynak === 'api' &&
      ilac.kaynakAdi &&
      ilac.kaynakAdi.includes('TİTCK') &&
      !ilac.kaynakAdi.includes('OpenFDA')
    ) {
      setApiSorgulaniyor(true);
      try {
        const zengin = await ilaciOpenFdaIleZenginlestir(ilac);
        setBulunanIlac(zengin);
      } finally {
        setApiSorgulaniyor(false);
      }
    }
  };

  const handleKaydet = async (notBilgileriyleMi: boolean = false) => {
    setHataMesaji(null);
    setBilgiMesaji(null);

    const temizBarkod = gs1BarkodCozumle(barkodKodu);
    if (!barkodGecerliMi(temizBarkod)) {
      setHataMesaji('Lütfen geçerli bir ilaç barkodu yazın (en az 4 karakter).');
      return;
    }

    const adetSayi = Number(barkodSayisi.replace(',', '.'));
    if (!barkodSayisi.trim() || Number.isNaN(adetSayi) || adetSayi <= 0) {
      setHataMesaji('Barkod sayısı en az 1 olmalıdır.');
      return;
    }

    if (notBilgileriyleMi && !ilacAdi.trim() && !notKullanimAlani.trim()) {
      setHataMesaji('Not eklemek için en az ilaç adı veya kullanım alanı bilgisi girin.');
      return;
    }

    const ekBilgiler = notBilgileriyleMi
      ? {
          ilacAdi: ilacAdi.trim() || undefined,
          barkodTipi: sonBarkodTipi,
          kullanimAlani: notKullanimAlani.trim() || undefined,
          yanEtkilerVeUyarilar: notYanEtkiler.trim() || undefined,
          etArinmaSuresi: notEtArinma.trim() || undefined,
          sutArinmaSuresi: notSutArinma.trim() || undefined,
          kontrendikasyonlar: notKontrendikasyon.trim() || undefined,
        }
      : {
          barkodTipi: sonBarkodTipi,
          kullanimAlani: bulunanIlac?.kullanimAlani,
          yanEtkilerVeUyarilar: bulunanIlac?.yanEtkilerVeUyarilar,
          etArinmaSuresi: bulunanIlac?.etArinmaSuresi,
          sutArinmaSuresi: bulunanIlac?.sutArinmaSuresi,
          kontrendikasyonlar: bulunanIlac?.kontrendikasyonlar,
        };

    const guncel = manuelBarkodKaydet(
      kayitlar,
      temizBarkod,
      adetSayi,
      ilacAdi || bulunanIlac?.ilacAdi,
      ekBilgiler
    );
    const kaydedilen = guncel.find((k) => k.barkod === temizBarkod);
    setKayitlar(guncel);

    if (userId && kaydedilen) {
      setKaydediliyor(true);
      try {
        const bulutKaydi = await ilacBarkodFirestoreKaydet(userId, kaydedilen);
        setKayitlar((prev) =>
          prev.map((k) => (k.barkod === temizBarkod ? bulutKaydi : k))
        );
        setBilgiMesaji(
          `${temizBarkod} barkodu ve sayısı (${Math.floor(adetSayi)}) buluta kaydedildi.`
        );
      } catch {
        setBilgiMesaji(
          `${temizBarkod} barkodu yerel olarak kaydedildi (bulut bağlantısı sağlanamadı).`
        );
      } finally {
        setKaydediliyor(false);
      }
    } else {
      setBilgiMesaji(
        `${temizBarkod} barkodu ve sayısı (${Math.floor(adetSayi)}) kaydedildi.`
      );
    }

    if (notBilgileriyleMi) {
      const yeniBilgi = ilacBilgisiBul(temizBarkod, guncel);
      if (yeniBilgi) {
        setBulunanIlac(yeniBilgi);
        setKayitBulunamadi(false);
      }
      setNotFormuAcik(false);
    }

    setBarkodKodu('');
    setIlacAdi('');
    setBarkodSayisi('1');
    setNotKullanimAlani('');
    setNotYanEtkiler('');
    setNotEtArinma('');
    setNotSutArinma('');
    setNotKontrendikasyon('');
  };

  return (
    <>
      <ScrollView
        style={[styles.scrollWrap, koyuTema && styles.darkBox]}
        contentContainerStyle={styles.container}
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
      >
      <Text style={[styles.baslik, koyuTema && styles.lightText]}>
        İlaç Barkod Okuyucu & Sayı Takibi
      </Text>

      <Pressable style={styles.kameraBtn} onPress={() => void handleKameraAc()}>
        <Text style={styles.kameraBtnText}>Kamera ile Barkod Oku</Text>
        <Text style={styles.kameraAltText}>
          EAN-13 · Code 128 · QR · DataMatrix · Çevrimiçi API destekli
        </Text>
      </Pressable>

      {izinReddedildi && (
        <View style={[styles.uyariKutusu, koyuTema && styles.uyariKutusuDark]}>
          <Text style={[styles.uyariMetin, koyuTema && styles.uyariMetinDark]}>
            Kamera izni reddedildiği için tarayıcı açılamadı. Ayarlardan izin
            verebilir veya barkodu aşağıya manuel yazabilirsiniz.
          </Text>
          <Pressable style={styles.ayarlarBtn} onPress={ayarlaraYonlendir}>
            <Text style={styles.ayarlarBtnText}>Ayarları Aç</Text>
          </Pressable>
        </View>
      )}

      <View style={styles.barkodSatir}>
        <TextInput
          value={barkodKodu}
          onChangeText={(val) => {
            setBarkodKodu(val);
            if (hataMesaji) setHataMesaji(null);
          }}
          placeholder="Barkod yazın (örn: 8699532090881)"
          placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
          style={[styles.input, styles.barkodInput, koyuTema && styles.darkInput]}
        />
        <Pressable
          style={[styles.sorgulaBtn, apiSorgulaniyor && styles.disabledBtn]}
          disabled={apiSorgulaniyor}
          onPress={() => void barkodSorgula(barkodKodu)}
        >
          <Text style={styles.sorgulaBtnText}>
            {apiSorgulaniyor ? '...' : 'Sorgula'}
          </Text>
        </Pressable>
      </View>

      {apiSorgulaniyor && (
        <View style={[styles.yukleniyorKutu, koyuTema && styles.darkSatir]}>
          <ActivityIndicator size="small" color="#0284c7" />
          <Text style={[styles.yukleniyorMetin, koyuTema && styles.mutedText]}>
            Çevrimiçi API&apos;lerde aranıyor (TİTCK, OpenFDA, Open Products/Food/Beauty Facts, UPCitemdb)...
          </Text>
        </View>
      )}

      {hataMesaji && <Text style={styles.hataText}>{hataMesaji}</Text>}
      {bilgiMesaji && <Text style={styles.bilgiText}>{bilgiMesaji}</Text>}

      {bulunanIlac && (
        <View style={[styles.sonucKart, koyuTema && styles.sonucKartDark]}>
          <View style={styles.sonucUst}>
            <View style={styles.sonucBaslikGrup}>
              <Text style={[styles.ilacBaslik, koyuTema && styles.lightText]}>
                {bulunanIlac.ilacAdi}
              </Text>
              <Text style={[styles.ilacMeta, koyuTema && styles.mutedText]}>
                {`Barkod: ${bulunanIlac.barkod} · ${barkodTipiEtiketi(sonBarkodTipi)}`}
              </Text>
            </View>
            <View
              style={[
                styles.kaynakRozet,
                bulunanIlac.kaynak === 'kullanici' && styles.kaynakRozetKullanici,
                bulunanIlac.kaynak === 'api' && styles.kaynakRozetApi,
              ]}
            >
              <Text style={styles.kaynakRozetText}>
                {bulunanIlac.kaynak === 'kullanici'
                  ? 'Kayıtlı Not'
                  : bulunanIlac.kaynak === 'api'
                    ? 'Çevrimiçi API'
                    : 'Katalog'}
              </Text>
            </View>
          </View>

          <Text style={[styles.etkenText, koyuTema && styles.mutedText]}>
            {`${bulunanIlac.kategori} · Etken madde: ${bulunanIlac.etkenMadde}`}
          </Text>

          {(bulunanIlac.kaynakAdi || bulunanIlac.firmaAdi || bulunanIlac.durum) && (
            <Text style={[styles.apiKaynakMetin, koyuTema && styles.mutedText]}>
              {[
                bulunanIlac.kaynakAdi ? `Kaynak: ${bulunanIlac.kaynakAdi}` : null,
                bulunanIlac.firmaAdi ? `Firma: ${bulunanIlac.firmaAdi}` : null,
                bulunanIlac.durum ? `Durum: ${bulunanIlac.durum}` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </Text>
          )}

          <View style={[styles.bolumKutu, koyuTema && styles.bolumKutuDark]}>
            <Text style={[styles.bolumBaslik, koyuTema && styles.accentText]}>
              Yararları / Ne İşe Yarar (Kullanım Alanı)
            </Text>
            <Text style={[styles.bolumMetin, koyuTema && styles.lightText]}>
              {bulunanIlac.kullanimAlani}
            </Text>
          </View>

          <View style={[styles.riskKutu, koyuTema && styles.riskKutuDark]}>
            <Text style={[styles.riskBaslik, koyuTema && styles.riskBaslikDark]}>
              Zararları / Yan Etkileri ve Dikkat Edilmesi Gerekenler
            </Text>
            <Text style={[styles.bolumMetin, koyuTema && styles.lightText]}>
              {bulunanIlac.yanEtkilerVeUyarilar}
            </Text>

            <View style={styles.arinmaGrid}>
              <Text style={[styles.arinmaSatir, koyuTema && styles.riskMetinDark]}>
                {`• Et arınma süresi: ${bulunanIlac.etArinmaSuresi}`}
              </Text>
              <Text style={[styles.arinmaSatir, koyuTema && styles.riskMetinDark]}>
                {`• Süt arınma süresi: ${bulunanIlac.sutArinmaSuresi}`}
              </Text>
              <Text style={[styles.arinmaSatir, koyuTema && styles.riskMetinDark]}>
                {`• Kontrendikasyon: ${bulunanIlac.kontrendikasyonlar}`}
              </Text>
            </View>
          </View>

          <Text style={[styles.feragatMetin, koyuTema && styles.mutedText]}>
            Bu bilgiler referans amaçlıdır. Uygulama öncesi ilaç prospektüsünü
            kontrol edin ve veteriner hekime danışın.
          </Text>
        </View>
      )}

      {kayitBulunamadi && sonTarananBarkod && (
        <View style={[styles.bulunamadiKart, koyuTema && styles.bulunamadiKartDark]}>
          <Text style={[styles.bulunamadiBaslik, koyuTema && styles.riskBaslikDark]}>
            {apiAgHatasi ? 'Çevrimiçi API bağlantısı kurulamadı' : 'Kayıt bulunamadı'}
          </Text>
          <Text style={[styles.bolumMetin, koyuTema && styles.lightText]}>
            {apiAgHatasi
              ? `${sonTarananBarkod} (${barkodTipiEtiketi(sonBarkodTipi)}) için internet üzerinden API sorgusu yapılamadı. Bağlantınızı kontrol edip tekrar deneyin.`
              : `${sonTarananBarkod} (${barkodTipiEtiketi(sonBarkodTipi)}) barkodu yerel katalogda, kayıtlı notlarınızda ve çevrimiçi API'lerde bulunamadı.`}
          </Text>
          {denenenKaynaklar.length > 0 && (
            <Text style={[styles.denenenMetin, koyuTema && styles.mutedText]}>
              {`Sorgulanan kaynaklar: ${denenenKaynaklar.join(', ')}`}
            </Text>
          )}

          <View style={styles.ikiSutun}>
            <Pressable
              style={[styles.ikincilBtn, manuelAramaAcik && styles.ikincilBtnAktif]}
              onPress={() => {
                setManuelAramaAcik((prev) => !prev);
                setNotFormuAcik(false);
              }}
            >
              <Text
                style={[
                  styles.ikincilBtnText,
                  manuelAramaAcik && styles.lightText,
                ]}
              >
                Manuel İlaç Ara
              </Text>
            </Pressable>

            <Pressable
              style={[styles.ikincilBtn, notFormuAcik && styles.ikincilBtnAktif]}
              onPress={() => {
                setNotFormuAcik((prev) => !prev);
                setManuelAramaAcik(false);
              }}
            >
              <Text
                style={[styles.ikincilBtnText, notFormuAcik && styles.lightText]}
              >
                Not / Bilgi Ekle
              </Text>
            </Pressable>
          </View>

          <Pressable
            style={styles.googleAraBtn}
            onPress={() => {
              const sorgu = encodeURIComponent(`${sonTarananBarkod} ilaç`);
              void Linking.openURL(`https://www.google.com/search?q=${sorgu}`);
            }}
          >
            <Text style={styles.googleAraBtnText}>
              Google&apos;da Barkodu Ara ({sonTarananBarkod})
            </Text>
          </Pressable>

          {manuelAramaAcik && (
            <View style={styles.altPanel}>
              <TextInput
                value={aramaSorgusu}
                onChangeText={setAramaSorgusu}
                placeholder="İlaç adı, etken madde veya barkod ara..."
                placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                style={[styles.input, koyuTema && styles.darkInput]}
              />

              <Pressable
                style={[
                  styles.cevrimiciAraBtn,
                  cevrimiciAraniyor && styles.disabledBtn,
                ]}
                disabled={cevrimiciAraniyor}
                onPress={() => void handleCevrimiciAra()}
              >
                {cevrimiciAraniyor ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.cevrimiciAraBtnText}>
                    Çevrimiçi Ara (TİTCK 29.700+ İlaç & OpenFDA)
                  </Text>
                )}
              </Pressable>

              {cevrimiciAramaMesaji && (
                <Text style={[styles.altMetin, koyuTema && styles.mutedText]}>
                  {cevrimiciAramaMesaji}
                </Text>
              )}

              {gosterilenAramaSonuclari.length === 0 ? (
                <Text style={[styles.bosMetin, koyuTema && styles.mutedText]}>
                  Aramayla eşleşen ilaç bulunamadı.
                </Text>
              ) : (
                gosterilenAramaSonuclari.slice(0, 12).map((ilac) => (
                  <Pressable
                    key={`${ilac.kaynak}-${ilac.barkod}`}
                    style={[styles.aramaSatir, koyuTema && styles.darkSatir]}
                    onPress={() => void handleAramadanIlacSec(ilac)}
                  >
                    <Text style={[styles.barkodMetin, koyuTema && styles.lightText]}>
                      {ilac.ilacAdi}
                    </Text>
                    <Text style={[styles.altMetin, koyuTema && styles.mutedText]}>
                      {`${ilac.barkod.startsWith('fda-') ? 'OpenFDA' : ilac.barkod} · ${ilac.kategori}${ilac.kaynak === 'api' ? ' · Çevrimiçi' : ''}`}
                    </Text>
                  </Pressable>
                ))
              )}
            </View>
          )}

          {notFormuAcik && (
            <View style={styles.altPanel}>
              <TextInput
                value={ilacAdi}
                onChangeText={setIlacAdi}
                placeholder="İlaç adı"
                placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                style={[styles.input, koyuTema && styles.darkInput]}
              />
              <TextInput
                value={notKullanimAlani}
                onChangeText={setNotKullanimAlani}
                placeholder="Ne işe yarar / kullanım alanı notu"
                multiline
                placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                style={[styles.input, styles.cokSatirInput, koyuTema && styles.darkInput]}
              />
              <TextInput
                value={notYanEtkiler}
                onChangeText={setNotYanEtkiler}
                placeholder="Zararları / yan etkiler / uyarılar"
                multiline
                placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                style={[styles.input, styles.cokSatirInput, koyuTema && styles.darkInput]}
              />
              <View style={styles.ikiSutun}>
                <TextInput
                  value={notEtArinma}
                  onChangeText={setNotEtArinma}
                  placeholder="Et arınma (örn: 28 gün)"
                  placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                  style={[styles.input, styles.yarim, koyuTema && styles.darkInput]}
                />
                <TextInput
                  value={notSutArinma}
                  onChangeText={setNotSutArinma}
                  placeholder="Süt arınma (örn: 7 gün)"
                  placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                  style={[styles.input, styles.yarim, koyuTema && styles.darkInput]}
                />
              </View>
              <TextInput
                value={notKontrendikasyon}
                onChangeText={setNotKontrendikasyon}
                placeholder="Kontrendikasyon / dikkat notu (opsiyonel)"
                placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                style={[styles.input, koyuTema && styles.darkInput]}
              />
              <Pressable
                style={[styles.kaydetBtn, kaydediliyor && styles.disabledBtn]}
                disabled={kaydediliyor}
                onPress={() => void handleKaydet(true)}
              >
                <Text style={styles.kaydetBtnText}>
                  {kaydediliyor ? 'Kaydediliyor...' : 'Barkoda Not ve Sayı Kaydet'}
                </Text>
              </Pressable>
            </View>
          )}
        </View>
      )}

      <View style={styles.ikiSutun}>
        <TextInput
          value={barkodSayisi}
          onChangeText={(val) => {
            setBarkodSayisi(val);
            if (hataMesaji) setHataMesaji(null);
          }}
          placeholder="Barkod sayısı"
          keyboardType="number-pad"
          placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
          style={[styles.input, styles.yarim, koyuTema && styles.darkInput]}
        />

        <TextInput
          value={ilacAdi}
          onChangeText={setIlacAdi}
          placeholder="İlaç adı (opsiyonel)"
          placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
          style={[styles.input, styles.yarim, koyuTema && styles.darkInput]}
        />
      </View>

      <Pressable
        style={[styles.kaydetBtn, kaydediliyor && styles.disabledBtn]}
        disabled={kaydediliyor}
        onPress={() => void handleKaydet(false)}
      >
        <Text style={styles.kaydetBtnText}>
          {kaydediliyor ? 'Kaydediliyor...' : 'Barkodu ve Sayıyı Kaydet'}
        </Text>
      </Pressable>

      <View style={styles.listeBaslikSatir}>
        <Text style={[styles.listeBaslik, koyuTema && styles.lightText]}>
          Kayıtlı Barkodlar
        </Text>
        {yukleniyor && <ActivityIndicator size="small" color="#0f766e" />}
      </View>

      {kayitlar.length === 0 ? (
        <Text style={[styles.bosMetin, koyuTema && styles.mutedText]}>
          Henüz barkod kaydı girilmedi.
        </Text>
      ) : (
        kayitlar.map((item) => (
          <Pressable
            key={item.id}
            style={[styles.kayitSatiri, koyuTema && styles.darkSatir]}
            onPress={() => void barkodSorgula(item.barkod, item.barkodTipi)}
          >
            <View style={styles.kayitBilgi}>
              <Text style={[styles.barkodMetin, koyuTema && styles.lightText]}>
                {item.barkod}
              </Text>
              <Text style={[styles.altMetin, koyuTema && styles.mutedText]}>
                {item.ilacAdi}
              </Text>
            </View>
            <Text style={styles.adetRozet}>{`${item.adet} adet`}</Text>
          </Pressable>
        ))
      )}

      </ScrollView>

      <BarkodTarayiciModal
        visible={tarayiciAcik}
        onClose={handleTarayiciKapat}
        onBarkodOkundu={handleBarkodOkundu}
      />
    </>
  );
};

const styles = StyleSheet.create({
  scrollWrap: {
    maxHeight: 520,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  container: {
    padding: 12,
    gap: 8,
  },
  darkBox: {
    backgroundColor: '#1e293b',
    borderColor: '#334155',
  },
  baslik: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  lightText: { color: '#f8fafc' },
  mutedText: { color: '#94a3b8' },
  accentText: { color: '#2dd4bf' },
  kameraBtn: {
    backgroundColor: '#0284c7',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 10,
    alignItems: 'center',
    gap: 2,
  },
  kameraBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 14,
  },
  kameraAltText: {
    color: '#e0f2fe',
    fontSize: 11,
    fontWeight: '600',
  },
  uyariKutusu: {
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#f59e0b',
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  uyariKutusuDark: {
    backgroundColor: '#451a03',
    borderColor: '#d97706',
  },
  uyariMetin: {
    fontSize: 12,
    color: '#78350f',
    lineHeight: 17,
  },
  uyariMetinDark: {
    color: '#fde68a',
  },
  ayarlarBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#d97706',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  ayarlarBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  barkodSatir: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  barkodInput: {
    flex: 1,
  },
  sorgulaBtn: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
  },
  sorgulaBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
  yukleniyorKutu: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#f0f9ff',
    borderWidth: 1,
    borderColor: '#bae6fd',
    borderRadius: 8,
    padding: 10,
  },
  yukleniyorMetin: {
    flex: 1,
    fontSize: 12,
    color: '#0369a1',
    fontWeight: '600',
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#0f172a',
  },
  cokSatirInput: {
    minHeight: 54,
    textAlignVertical: 'top',
  },
  darkInput: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    color: '#f8fafc',
  },
  ikiSutun: {
    flexDirection: 'row',
    gap: 8,
  },
  yarim: {
    flex: 1,
  },
  hataText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '600',
  },
  bilgiText: {
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '600',
  },
  sonucKart: {
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#0f766e',
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  sonucKartDark: {
    backgroundColor: '#0f172a',
    borderColor: '#14b8a6',
  },
  sonucUst: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 8,
  },
  sonucBaslikGrup: {
    flex: 1,
    gap: 2,
  },
  ilacBaslik: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0f172a',
  },
  ilacMeta: {
    fontSize: 11,
    color: '#475569',
    fontWeight: '600',
  },
  kaynakRozet: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  kaynakRozetKullanici: {
    backgroundColor: '#475569',
  },
  kaynakRozetApi: {
    backgroundColor: '#0284c7',
  },
  kaynakRozetText: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  etkenText: {
    fontSize: 12,
    color: '#475569',
  },
  apiKaynakMetin: {
    fontSize: 11,
    color: '#0369a1',
    fontWeight: '600',
  },
  bolumKutu: {
    backgroundColor: '#ecfdf5',
    borderRadius: 8,
    padding: 8,
    gap: 3,
  },
  bolumKutuDark: {
    backgroundColor: '#064e3b',
  },
  bolumBaslik: {
    fontSize: 12,
    fontWeight: '700',
    color: '#0f766e',
  },
  bolumMetin: {
    fontSize: 12,
    color: '#1e293b',
    lineHeight: 17,
  },
  riskKutu: {
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#fecaca',
    borderRadius: 8,
    padding: 8,
    gap: 4,
  },
  riskKutuDark: {
    backgroundColor: '#450a0a',
    borderColor: '#f87171',
  },
  riskBaslik: {
    fontSize: 12,
    fontWeight: '700',
    color: '#b91c1c',
  },
  riskBaslikDark: {
    color: '#fca5a5',
  },
  arinmaGrid: {
    marginTop: 4,
    gap: 2,
  },
  arinmaSatir: {
    fontSize: 11.5,
    fontWeight: '600',
    color: '#7f1d1d',
  },
  riskMetinDark: {
    color: '#fecaca',
  },
  feragatMetin: {
    fontSize: 10.5,
    color: '#64748b',
    fontStyle: 'italic',
    lineHeight: 14,
  },
  bulunamadiKart: {
    backgroundColor: '#fff7ed',
    borderWidth: 1,
    borderColor: '#fb923c',
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },
  bulunamadiKartDark: {
    backgroundColor: '#431407',
    borderColor: '#ea580c',
  },
  bulunamadiBaslik: {
    fontSize: 14,
    fontWeight: '700',
    color: '#c2410c',
  },
  denenenMetin: {
    fontSize: 10.5,
    color: '#7c2d12',
    fontStyle: 'italic',
  },
  ikincilBtn: {
    flex: 1,
    backgroundColor: '#e2e8f0',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  ikincilBtnAktif: {
    backgroundColor: '#0284c7',
  },
  ikincilBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#1e293b',
  },
  altPanel: {
    gap: 6,
    marginTop: 2,
  },
  cevrimiciAraBtn: {
    backgroundColor: '#0284c7',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  cevrimiciAraBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  googleAraBtn: {
    backgroundColor: '#1e293b',
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  googleAraBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  aramaSatir: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#cbd5e1',
  },
  kaydetBtn: {
    backgroundColor: '#0f766e',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  kaydetBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  listeBaslikSatir: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
  },
  listeBaslik: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  bosMetin: {
    fontSize: 12,
    color: '#64748b',
    paddingVertical: 4,
  },
  kayitSatiri: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    gap: 8,
  },
  kayitBilgi: {
    flex: 1,
  },
  darkSatir: {
    borderBottomColor: '#334155',
  },
  barkodMetin: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f172a',
  },
  altMetin: {
    fontSize: 11,
    color: '#64748b',
    marginTop: 2,
  },
  adetRozet: {
    fontSize: 13,
    fontWeight: '700',
    color: '#0f766e',
  },
});
