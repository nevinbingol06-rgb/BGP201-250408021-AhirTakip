import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import {
  bugununTarihAnahtari,
  sutVerimiKaydet,
  sutVerimiOzetiHesapla,
} from '../services/firestoreService';
import { sutVerimiDususuKontrolEt } from '../services/sutVerimiDususuKontrol';
import { IlacBarkodPaneli } from '../components/IlacBarkodPaneli';
import { YemSayaciPaneli } from '../components/YemSayaciPaneli';
import { HayvanFotoSecici } from '../components/HayvanFotoSecici';
import {
  Hayvan,
  HayvanTuru,
  KokStackParamListesi,
  SaglikDurumu,
  SutKaydi,
  SutOzeti,
} from '../types/ahir';

interface Props {
  hayvanlar: Hayvan[];
  onHayvanEkle: (yeniHayvan: Omit<Hayvan, 'id'>) => void;
  onHayvanSil?: (hayvanId: string) => Promise<void> | void;
  onSutKaydet?: (hayvanId: string, litre: number) => Promise<void> | void;
  onSutGuncellendi?: (hayvanId: string, yeniKayitlar: SutKaydi[]) => void;
  userId?: string;
  koyuTema: boolean;
}

interface FormHatalari {
  kupeNo?: string;
  ad?: string;
  yasAy?: string;
  agirlikKg?: string;
  bolum?: string;
}

const DURUM_RENKLERI: Record<SaglikDurumu, string> = {
  Sağlıklı: '#2e7d32',
  Tedavide: '#c62828',
  'Aşı Bekliyor': '#ef6c00',
};

const TURLER: HayvanTuru[] = ['İnek', 'Buzağı', 'Koyun', 'Keçi'];
const DURUMLAR: SaglikDurumu[] = ['Sağlıklı', 'Aşı Bekliyor', 'Tedavide'];
const FILTRE_SECENEKLERI: Array<'Tümü' | SaglikDurumu> = [
  'Tümü',
  'Sağlıklı',
  'Aşı Bekliyor',
  'Tedavide',
];

function degisimEtiketiOlustur(
  etiket: string,
  yuzde: number | null
): { metin: string; renk: string; arkaPlan: string } {
  if (yuzde === null) {
    return {
      metin: `${etiket}: Veri yok`,
      renk: '#64748b',
      arkaPlan: '#e2e8f0',
    };
  }
  if (yuzde > 0) {
    return {
      metin: `${etiket}: %${yuzde} yüksek`,
      renk: '#166534',
      arkaPlan: '#dcfce7',
    };
  }
  if (yuzde < 0) {
    return {
      metin: `${etiket}: %${Math.abs(yuzde)} düşük`,
      renk: '#991b1b',
      arkaPlan: '#fee2e2',
    };
  }
  return {
    metin: `${etiket}: %0 aynı`,
    renk: '#334155',
    arkaPlan: '#f1f5f9',
  };
}

const SutKazaniSema: React.FC<{ ozet: SutOzeti; koyuTema: boolean }> = ({
  ozet,
  koyuTema,
}) => {
  const dolulukYuzde = `${Math.round(ozet.dolulukOrani * 100)}%` as `${number}%`;

  return (
    <View style={styles.kazanWrapper}>
      <View style={[styles.kazanKapak, koyuTema && styles.kazanKapakDark]} />
      <View style={[styles.kazanGovde, koyuTema && styles.kazanGovdeDark]}>
        <View style={[styles.sutSivisi, { height: dolulukYuzde }]} />
        <View style={styles.kazanIcerik}>
          <Text style={styles.kazanBaslik}>GÜNLÜK SÜT</Text>
          <Text style={styles.kazanDeger}>{`${ozet.gunlukLitre.toFixed(1)} L`}</Text>
          <View style={styles.kazanAyirac} />
          <Text style={styles.kazanZirveBaslik}>AYIN EN ÇOK</Text>
          {ozet.enCokGunTarih ? (
            <Text style={styles.kazanZirveDeger} numberOfLines={2}>
              {`${ozet.enCokGunTarih} · ${ozet.enCokGunLitre.toFixed(1)}L`}
            </Text>
          ) : (
            <Text style={styles.kazanZirveDeger}>Henüz kayıt yok</Text>
          )}
        </View>
      </View>
      <View style={[styles.kazanTaban, koyuTema && styles.kazanTabanDark]} />
    </View>
  );
};

export const HayvanListesiScreen: React.FC<Props> = ({
  hayvanlar,
  onHayvanEkle,
  onHayvanSil,
  onSutKaydet,
  onSutGuncellendi,
  userId,
  koyuTema,
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<KokStackParamListesi>>();

  const [arama, setArama] = useState('');
  const [seciliDurum, setSeciliDurum] = useState<'Tümü' | SaglikDurumu>('Tümü');
  const [formAcik, setFormAcik] = useState(false);
  const [barkodPanelAcik, setBarkodPanelAcik] = useState(false);
  const [yemPanelAcik, setYemPanelAcik] = useState(false);

  const [yerelSutKayitlari, setYerelSutKayitlari] = useState<Record<string, SutKaydi[]>>({});
  const [acikSutKartId, setAcikSutKartId] = useState<string | null>(null);
  const [sutGirdiLitre, setSutGirdiLitre] = useState('');
  const [sutKaydediliyor, setSutKaydediliyor] = useState(false);
  const [sutHata, setSutHata] = useState<string | null>(null);

  const [kupeNo, setKupeNo] = useState('');
  const [ad, setAd] = useState('');
  const [tur, setTur] = useState<HayvanTuru>('İnek');
  const [yasAy, setYasAy] = useState('');
  const [agirlikKg, setAgirlikKg] = useState('');
  const [bolum, setBolum] = useState('');
  const [durum, setDurum] = useState<SaglikDurumu>('Sağlıklı');
  const [notlar, setNotlar] = useState('');
  const [fotoUri, setFotoUri] = useState<string | undefined>(undefined);
  const [hatalar, setHatalar] = useState<FormHatalari>({});
  const [basariMesaji, setBasariMesaji] = useState<string | null>(null);

  const zenginlestirilmisHayvanlar = useMemo(() => {
    return hayvanlar.map((h) => ({
      ...h,
      sutKayitlari: yerelSutKayitlari[h.id] ?? h.sutKayitlari ?? [],
    }));
  }, [hayvanlar, yerelSutKayitlari]);

  const filtrelenen = useMemo(() => {
    const q = arama.trim().toLowerCase();
    return zenginlestirilmisHayvanlar.filter((h) => {
      const durumEslesiyor = seciliDurum === 'Tümü' || h.durum === seciliDurum;
      if (!durumEslesiyor) return false;
      if (!q) return true;
      return (
        h.kupeNo.toLowerCase().includes(q) ||
        h.ad.toLowerCase().includes(q) ||
        h.tur.toLowerCase().includes(q) ||
        h.bolum.toLowerCase().includes(q)
      );
    });
  }, [arama, zenginlestirilmisHayvanlar, seciliDurum]);

  const formuDogrula = (): boolean => {
    const yeniHatalar: FormHatalari = {};
    const temizKupe = kupeNo.trim().toUpperCase();
    const temizAd = ad.trim();
    const temizBolum = bolum.trim();
    const yasSayi = Number(yasAy.replace(',', '.'));
    const agirlikSayi = Number(agirlikKg.replace(',', '.'));

    if (!temizKupe) {
      yeniHatalar.kupeNo = 'Küpe numarası zorunludur.';
    } else if (temizKupe.length < 5) {
      yeniHatalar.kupeNo = 'Küpe numarası en az 5 karakter olmalıdır.';
    } else if (hayvanlar.some((h) => h.kupeNo.toUpperCase() === temizKupe)) {
      yeniHatalar.kupeNo = 'Bu küpe numarası zaten kayıtlı.';
    }

    if (!temizAd || temizAd.length < 2) {
      yeniHatalar.ad = 'Hayvan adı en az 2 karakter olmalıdır.';
    }

    if (!yasAy.trim() || Number.isNaN(yasSayi) || yasSayi <= 0) {
      yeniHatalar.yasAy = 'Geçerli bir yaş (ay) değeri girin.';
    }

    if (!agirlikKg.trim() || Number.isNaN(agirlikSayi) || agirlikSayi <= 0) {
      yeniHatalar.agirlikKg = 'Geçerli bir ağırlık (kg) değeri girin.';
    }

    if (!temizBolum || temizBolum.length < 2) {
      yeniHatalar.bolum = 'Ahır veya bölüm bilgisi zorunludur.';
    }

    setHatalar(yeniHatalar);
    return Object.keys(yeniHatalar).length === 0;
  };

  const handleKaydet = () => {
    setBasariMesaji(null);
    if (!formuDogrula()) return;

    onHayvanEkle({
      kupeNo: kupeNo.trim().toUpperCase(),
      ad: ad.trim(),
      tur,
      yasAy: Math.round(Number(yasAy.replace(',', '.'))),
      agirlikKg: Number(agirlikKg.replace(',', '.')),
      bolum: bolum.trim(),
      durum,
      notlar: notlar.trim() || 'Yeni kayıt eklendi.',
      fotoUri,
      sutKayitlari: [],
    });

    setKupeNo('');
    setAd('');
    setTur('İnek');
    setYasAy('');
    setAgirlikKg('');
    setBolum('');
    setDurum('Sağlıklı');
    setNotlar('');
    setFotoUri(undefined);
    setHatalar({});
    setFormAcik(false);
    setBasariMesaji('Yeni hayvan kaydı listeye eklendi.');
  };

  const handleSil = async (hayvan: Hayvan) => {
    if (!onHayvanSil) return;
    setBasariMesaji(null);
    await onHayvanSil(hayvan.id);
    setBasariMesaji(`${hayvan.ad} kaydı silindi.`);
  };

  const handleSutKutusuAc = (hayvan: Hayvan) => {
    setSutHata(null);
    if (acikSutKartId === hayvan.id) {
      setAcikSutKartId(null);
      setSutGirdiLitre('');
      return;
    }
    const bugun = bugununTarihAnahtari();
    const bugunku = (hayvan.sutKayitlari ?? []).find((k) => k.tarih === bugun);
    setAcikSutKartId(hayvan.id);
    setSutGirdiLitre(bugunku ? String(bugunku.litre) : '');
  };

  const handleSutKaydet = async (hayvan: Hayvan) => {
    setSutHata(null);
    const litreDeger = Number(sutGirdiLitre.replace(',', '.'));
    if (!sutGirdiLitre.trim() || Number.isNaN(litreDeger) || litreDeger < 0 || litreDeger > 150) {
      setSutHata('0 ile 150 arasında geçerli bir litre değeri girin.');
      return;
    }

    setSutKaydediliyor(true);
    try {
      const bugun = bugununTarihAnahtari();
      const mevcut = hayvan.sutKayitlari ?? [];
      const guncelListe: SutKaydi[] = [
        ...mevcut.filter((k) => k.tarih !== bugun),
        { tarih: bugun, litre: litreDeger },
      ].sort((a, b) => a.tarih.localeCompare(b.tarih));

      if (onSutKaydet) {
        await onSutKaydet(hayvan.id, litreDeger);
      } else if (userId) {
        await sutVerimiKaydet(userId, hayvan, litreDeger, bugun);
      }

      setYerelSutKayitlari((prev) => ({
        ...prev,
        [hayvan.id]: guncelListe,
      }));
      onSutGuncellendi?.(hayvan.id, guncelListe);

      setAcikSutKartId(null);
      setSutGirdiLitre('');
      setBasariMesaji(`${hayvan.ad} için günlük süt verimi (${litreDeger.toFixed(1)} L) kaydedildi.`);
    } catch {
      setSutHata('Süt verimi kaydedilirken bir hata oluştu.');
    } finally {
      setSutKaydediliyor(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, koyuTema && styles.darkBg]}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.title, koyuTema && styles.lightText]}>Ahır Hayvan Listesi</Text>
            <Text style={[styles.subtitle, koyuTema && styles.mutedText]}>
              {`Gösterilen: ${filtrelenen.length} / ${zenginlestirilmisHayvanlar.length} kayıt`}
            </Text>
          </View>
          <Pressable
            style={styles.addToggleBtn}
            onPress={() => {
              setBasariMesaji(null);
              setFormAcik((prev) => !prev);
            }}
          >
            <Text style={styles.addToggleText}>{formAcik ? 'Kapat' : '+ Yeni Hayvan'}</Text>
          </Pressable>
        </View>

        <View style={styles.aracSatir}>
          <Pressable
            style={[styles.aracBtn, barkodPanelAcik && styles.aracBtnAktif]}
            onPress={() => setBarkodPanelAcik((prev) => !prev)}
          >
            <Text style={[styles.aracBtnText, barkodPanelAcik && styles.aracBtnTextAktif]}>
              {barkodPanelAcik ? 'İlaç Barkodu Kapat' : 'İlaç Barkod & Sayı'}
            </Text>
          </Pressable>

          <Pressable
            style={[styles.aracBtn, yemPanelAcik && styles.aracBtnAktif]}
            onPress={() => setYemPanelAcik((prev) => !prev)}
          >
            <Text style={[styles.aracBtnText, yemPanelAcik && styles.aracBtnTextAktif]}>
              {yemPanelAcik ? 'Yem Sayacı Kapat' : 'Yem Stoğu & Sayacı'}
            </Text>
          </Pressable>
        </View>

        {barkodPanelAcik && <IlacBarkodPaneli koyuTema={koyuTema} userId={userId} />}
        {yemPanelAcik && <YemSayaciPaneli koyuTema={koyuTema} />}

        {basariMesaji && (
          <View style={styles.successBox}>
            <Text style={styles.successText}>{basariMesaji}</Text>
          </View>
        )}

        {formAcik && (
          <ScrollView
            style={[styles.formCard, koyuTema && styles.darkCard]}
            contentContainerStyle={styles.formContent}
            nestedScrollEnabled
          >
            <Text style={[styles.formTitle, koyuTema && styles.lightText]}>Yeni Hayvan Ekle</Text>

            <TextInput
              value={kupeNo}
              onChangeText={(val) => {
                setKupeNo(val);
                if (hatalar.kupeNo) setHatalar((p) => ({ ...p, kupeNo: undefined }));
              }}
              placeholder="Küpe No (örn: TR-06-00301)"
              placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
              style={[styles.input, koyuTema && styles.darkInput]}
            />
            {hatalar.kupeNo && <Text style={styles.errorText}>{hatalar.kupeNo}</Text>}

            <TextInput
              value={ad}
              onChangeText={(val) => {
                setAd(val);
                if (hatalar.ad) setHatalar((p) => ({ ...p, ad: undefined }));
              }}
              placeholder="Hayvan Adı (örn: Karabaş)"
              placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
              style={[styles.input, koyuTema && styles.darkInput]}
            />
            {hatalar.ad && <Text style={styles.errorText}>{hatalar.ad}</Text>}

            <View style={styles.chipRow}>
              {TURLER.map((itemTur) => {
                const aktif = tur === itemTur;
                return (
                  <Pressable
                    key={itemTur}
                    style={[styles.chip, aktif && styles.chipActive]}
                    onPress={() => setTur(itemTur)}
                  >
                    <Text style={[styles.chipText, aktif && styles.chipTextActive]}>{itemTur}</Text>
                  </Pressable>
                );
              })}
            </View>

            <View style={styles.twoCol}>
              <View style={styles.col}>
                <TextInput
                  value={yasAy}
                  onChangeText={(val) => {
                    setYasAy(val);
                    if (hatalar.yasAy) setHatalar((p) => ({ ...p, yasAy: undefined }));
                  }}
                  placeholder="Yaş (Ay)"
                  keyboardType="numeric"
                  placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                  style={[styles.input, koyuTema && styles.darkInput]}
                />
                {hatalar.yasAy && <Text style={styles.errorText}>{hatalar.yasAy}</Text>}
              </View>
              <View style={styles.col}>
                <TextInput
                  value={agirlikKg}
                  onChangeText={(val) => {
                    setAgirlikKg(val);
                    if (hatalar.agirlikKg) setHatalar((p) => ({ ...p, agirlikKg: undefined }));
                  }}
                  placeholder="Ağırlık (kg)"
                  keyboardType="numeric"
                  placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                  style={[styles.input, koyuTema && styles.darkInput]}
                />
                {hatalar.agirlikKg && <Text style={styles.errorText}>{hatalar.agirlikKg}</Text>}
              </View>
            </View>

            <TextInput
              value={bolum}
              onChangeText={(val) => {
                setBolum(val);
                if (hatalar.bolum) setHatalar((p) => ({ ...p, bolum: undefined }));
              }}
              placeholder="Bölüm (örn: 1. Sağım Bölümü)"
              placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
              style={[styles.input, koyuTema && styles.darkInput]}
            />
            {hatalar.bolum && <Text style={styles.errorText}>{hatalar.bolum}</Text>}

            <View style={styles.chipRow}>
              {DURUMLAR.map((itemDurum) => {
                const aktif = durum === itemDurum;
                return (
                  <Pressable
                    key={itemDurum}
                    style={[styles.chip, aktif && styles.chipActive]}
                    onPress={() => setDurum(itemDurum)}
                  >
                    <Text style={[styles.chipText, aktif && styles.chipTextActive]}>
                      {itemDurum}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TextInput
              value={notlar}
              onChangeText={setNotlar}
              placeholder="Notlar (isteğe bağlı)"
              placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
              style={[styles.input, koyuTema && styles.darkInput]}
            />

            <HayvanFotoSecici
              fotoUri={fotoUri}
              onFotoDegistir={setFotoUri}
              koyuTema={koyuTema}
            />

            <Pressable style={styles.saveBtn} onPress={handleKaydet}>
              <Text style={styles.saveBtnText}>Kaydı Ekle</Text>
            </Pressable>
          </ScrollView>
        )}

        <TextInput
          value={arama}
          onChangeText={setArama}
          placeholder="Küpe no, isim, tür veya bölüm ara..."
          placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
          style={[styles.input, koyuTema && styles.darkInput]}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterRow}
        >
          {FILTRE_SECENEKLERI.map((filtre) => {
            const aktif = seciliDurum === filtre;
            return (
              <Pressable
                key={filtre}
                style={[styles.chip, aktif && styles.chipActive]}
                onPress={() => setSeciliDurum(filtre)}
              >
                <Text style={[styles.chipText, aktif && styles.chipTextActive]}>{filtre}</Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtrelenen}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={[styles.emptyBox, koyuTema && styles.darkCard]}>
            <Text style={[styles.emptyTitle, koyuTema && styles.lightText]}>
              Kayıt bulunamadı
            </Text>
            <Text style={[styles.emptyDesc, koyuTema && styles.mutedText]}>
              Arama terimini veya sağlık filtresini değiştirerek tekrar deneyin.
            </Text>
            <Pressable
              style={styles.resetBtn}
              onPress={() => {
                setArama('');
                setSeciliDurum('Tümü');
              }}
            >
              <Text style={styles.resetBtnText}>Filtreleri Sıfırla</Text>
            </Pressable>
          </View>
        }
        renderItem={({ item }) => {
          const ozet = sutVerimiOzetiHesapla(item);
          const haftalikRozet = degisimEtiketiOlustur('Haftalık', ozet.haftalikDegisimYuzde);
          const aylikRozet = degisimEtiketiOlustur('Aylık', ozet.aylikDegisimYuzde);
          const dususDurumu = sutVerimiDususuKontrolEt(item.sutKayitlari ?? []);
          const sutFormAcik = acikSutKartId === item.id;

          return (
            <View style={[styles.card, koyuTema && styles.darkCard]}>
              <Pressable
                onPress={() => navigation.navigate('HayvanDetay', { hayvanId: item.id })}
              >
                <View style={styles.cardTop}>
                  <Text style={[styles.kupeNo, koyuTema && styles.lightText]}>{item.kupeNo}</Text>
                  <View style={styles.cardTopRight}>
                    <View style={[styles.badge, { backgroundColor: DURUM_RENKLERI[item.durum] }]}>
                      <Text style={styles.badgeText}>{item.durum}</Text>
                    </View>
                    {onHayvanSil && (
                      <Pressable style={styles.deleteBtn} onPress={() => handleSil(item)}>
                        <Text style={styles.deleteBtnText}>Sil</Text>
                      </Pressable>
                    )}
                  </View>
                </View>
                <Text style={[styles.name, koyuTema && styles.lightText]}>
                  {`${item.ad} · ${item.tur}`}
                </Text>
                <Text style={[styles.meta, koyuTema && styles.mutedText]}>
                  {`${item.bolum} | ${item.yasAy} ay | ${item.agirlikKg} kg`}
                </Text>

                {dususDurumu.uyariVar && (
                  <View style={[styles.dususRozeti, koyuTema && styles.dususRozetiDark]}>
                    <Text style={styles.dususRozetiBaslik}>
                      {`Süt Verimi Düştü (-%${dususDurumu.dususYuzdesi.toFixed(1)})`}
                    </Text>
                    <Text
                      style={[
                        styles.dususRozetiDetay,
                        koyuTema && styles.dususRozetiDetayDark,
                      ]}
                    >
                      {`Son: ${dususDurumu.sonLitre.toFixed(1)} L • Geçmiş Ort.: ${dususDurumu.ortalamaLitre.toFixed(1)} L`}
                    </Text>
                  </View>
                )}
              </Pressable>

              <View style={[styles.sutPanel, koyuTema && styles.sutPanelDark]}>
                <SutKazaniSema ozet={ozet} koyuTema={koyuTema} />

                <View style={styles.sutSagTaraf}>
                  <View
                    style={[
                      styles.karsilastirmaRozet,
                      { backgroundColor: haftalikRozet.arkaPlan },
                    ]}
                  >
                    <Text style={[styles.karsilastirmaText, { color: haftalikRozet.renk }]}>
                      {haftalikRozet.metin}
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.karsilastirmaRozet,
                      { backgroundColor: aylikRozet.arkaPlan },
                    ]}
                  >
                    <Text style={[styles.karsilastirmaText, { color: aylikRozet.renk }]}>
                      {aylikRozet.metin}
                    </Text>
                  </View>

                  <Pressable
                    style={styles.sutGirBtn}
                    onPress={() => handleSutKutusuAc(item)}
                  >
                    <Text style={styles.sutGirBtnText}>
                      {sutFormAcik ? 'Kapat' : '+ Günlük Süt Gir'}
                    </Text>
                  </Pressable>
                </View>
              </View>

              {sutFormAcik && (
                <View style={styles.sutGirisSatiri}>
                  <TextInput
                    value={sutGirdiLitre}
                    onChangeText={(val) => {
                      setSutGirdiLitre(val);
                      if (sutHata) setSutHata(null);
                    }}
                    placeholder="Bugünkü süt (L, örn: 22.5)"
                    keyboardType="decimal-pad"
                    placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
                    style={[styles.sutInput, koyuTema && styles.darkInput]}
                  />
                  <Pressable
                    style={[styles.sutKaydetBtn, sutKaydediliyor && styles.disabledBtn]}
                    disabled={sutKaydediliyor}
                    onPress={() => handleSutKaydet(item)}
                  >
                    <Text style={styles.sutKaydetBtnText}>
                      {sutKaydediliyor ? '...' : 'Kaydet'}
                    </Text>
                  </Pressable>
                </View>
              )}
              {sutFormAcik && sutHata && (
                <Text style={styles.errorText}>{sutHata}</Text>
              )}
            </View>
          );
        }}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f5' },
  darkBg: { backgroundColor: '#0f172a' },
  header: { padding: 16, paddingBottom: 8, gap: 10 },
  headerTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 22, fontWeight: '700', color: '#1e293b' },
  subtitle: { fontSize: 13, color: '#475569', marginTop: 2 },
  lightText: { color: '#f8fafc' },
  mutedText: { color: '#94a3b8' },
  addToggleBtn: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  addToggleText: { color: '#ffffff', fontWeight: '700', fontSize: 13 },
  aracSatir: {
    flexDirection: 'row',
    gap: 8,
  },
  aracBtn: {
    flex: 1,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 10,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
  },
  aracBtnAktif: {
    backgroundColor: '#0284c7',
  },
  aracBtnText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#334155',
  },
  aracBtnTextAktif: {
    color: '#ffffff',
  },
  successBox: {
    backgroundColor: '#dcfce7',
    borderColor: '#86efac',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  successText: { color: '#166534', fontWeight: '600', fontSize: 13 },
  formCard: {
    maxHeight: 480,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#cbd5e1',
  },
  formContent: { padding: 12, gap: 8 },
  formTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  twoCol: { flexDirection: 'row', gap: 8 },
  col: { flex: 1 },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#0f172a',
  },
  darkInput: {
    backgroundColor: '#1e293b',
    borderColor: '#334155',
    color: '#f8fafc',
  },
  errorText: { color: '#dc2626', fontSize: 12, fontWeight: '600', marginTop: 2 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  filterRow: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: '#e2e8f0',
  },
  chipActive: { backgroundColor: '#0f766e' },
  chipText: { fontSize: 13, fontWeight: '600', color: '#334155' },
  chipTextActive: { color: '#ffffff' },
  saveBtn: {
    backgroundColor: '#0f766e',
    paddingVertical: 11,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  saveBtnText: { color: '#ffffff', fontWeight: '700', fontSize: 14 },
  listContent: { padding: 16, paddingTop: 8, gap: 12 },
  emptyBox: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 8,
  },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b' },
  emptyDesc: { fontSize: 13, color: '#475569', textAlign: 'center' },
  resetBtn: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  resetBtnText: { color: '#ffffff', fontWeight: '600', fontSize: 13 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 10,
  },
  darkCard: { backgroundColor: '#1e293b', borderColor: '#334155' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTopRight: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  kupeNo: { fontSize: 14, fontWeight: '700', color: '#0f766e' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: '#ffffff', fontSize: 12, fontWeight: '600' },
  deleteBtn: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  deleteBtnText: {
    color: '#b91c1c',
    fontSize: 12,
    fontWeight: '700',
  },
  name: { fontSize: 17, fontWeight: '600', color: '#1e293b', marginTop: 4 },
  meta: { fontSize: 13, color: '#475569', marginTop: 2 },
  dususRozeti: {
    marginTop: 8,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    backgroundColor: '#fef2f2',
    borderWidth: 1,
    borderColor: '#ef4444',
  },
  dususRozetiDark: {
    backgroundColor: '#450a0a',
    borderColor: '#f87171',
  },
  dususRozetiBaslik: {
    fontSize: 12,
    fontWeight: '800',
    color: '#b91c1c',
  },
  dususRozetiDetay: {
    fontSize: 11,
    fontWeight: '600',
    color: '#7f1d1d',
    marginTop: 2,
  },
  dususRozetiDetayDark: {
    color: '#fecaca',
  },
  sutPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 10,
    padding: 10,
    borderWidth: 1,
    borderColor: '#e2e2e2',
  },
  sutPanelDark: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
  },
  kazanWrapper: {
    width: 112,
    alignItems: 'center',
  },
  kazanKapak: {
    width: 72,
    height: 8,
    borderTopLeftRadius: 6,
    borderTopRightRadius: 6,
    backgroundColor: '#64748b',
  },
  kazanKapakDark: {
    backgroundColor: '#94a3b8',
  },
  kazanGovde: {
    width: 112,
    minHeight: 96,
    borderRadius: 16,
    borderWidth: 2.5,
    borderColor: '#475569',
    backgroundColor: '#e0f2fe',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  kazanGovdeDark: {
    borderColor: '#94a3b8',
    backgroundColor: '#1e293b',
  },
  sutSivisi: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#0284c7',
    opacity: 0.25,
  },
  kazanIcerik: {
    paddingHorizontal: 6,
    paddingVertical: 8,
    alignItems: 'center',
    zIndex: 1,
  },
  kazanBaslik: {
    fontSize: 9,
    fontWeight: '800',
    color: '#0369a1',
    letterSpacing: 0.5,
  },
  kazanDeger: {
    fontSize: 15,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 1,
  },
  kazanAyirac: {
    width: '75%',
    height: 1,
    backgroundColor: '#94a3b8',
    marginVertical: 5,
  },
  kazanZirveBaslik: {
    fontSize: 8.5,
    fontWeight: '700',
    color: '#475569',
  },
  kazanZirveDeger: {
    fontSize: 9.5,
    fontWeight: '700',
    color: '#0f766e',
    textAlign: 'center',
    marginTop: 1,
  },
  kazanTaban: {
    width: 86,
    height: 6,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    backgroundColor: '#475569',
  },
  kazanTabanDark: {
    backgroundColor: '#94a3b8',
  },
  sutSagTaraf: {
    flex: 1,
    gap: 6,
  },
  karsilastirmaRozet: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  karsilastirmaText: {
    fontSize: 12,
    fontWeight: '700',
  },
  sutGirBtn: {
    backgroundColor: '#0f766e',
    paddingVertical: 7,
    paddingHorizontal: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 2,
  },
  sutGirBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
  },
  sutGirisSatiri: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  sutInput: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#0f172a',
  },
  sutKaydetBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 8,
  },
  sutKaydetBtnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 13,
  },
  disabledBtn: {
    opacity: 0.6,
  },
});
