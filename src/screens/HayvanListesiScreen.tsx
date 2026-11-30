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
import { Hayvan, HayvanTuru, KokStackParamListesi, SaglikDurumu } from '../types/ahir';

interface Props {
  hayvanlar: Hayvan[];
  onHayvanEkle: (yeniHayvan: Omit<Hayvan, 'id'>) => void;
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
  'Sağlıklı': '#2e7d32',
  'Tedavide': '#c62828',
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

export const HayvanListesiScreen: React.FC<Props> = ({
  hayvanlar,
  onHayvanEkle,
  koyuTema,
}) => {
  const navigation = useNavigation<NativeStackNavigationProp<KokStackParamListesi>>();

  const [arama, setArama] = useState('');
  const [seciliDurum, setSeciliDurum] = useState<'Tümü' | SaglikDurumu>('Tümü');
  const [formAcik, setFormAcik] = useState(false);

  const [kupeNo, setKupeNo] = useState('');
  const [ad, setAd] = useState('');
  const [tur, setTur] = useState<HayvanTuru>('İnek');
  const [yasAy, setYasAy] = useState('');
  const [agirlikKg, setAgirlikKg] = useState('');
  const [bolum, setBolum] = useState('');
  const [durum, setDurum] = useState<SaglikDurumu>('Sağlıklı');
  const [notlar, setNotlar] = useState('');
  const [hatalar, setHatalar] = useState<FormHatalari>({});
  const [basariMesaji, setBasariMesaji] = useState<string | null>(null);

  const filtrelenen = useMemo(() => {
    const q = arama.trim().toLowerCase();
    return hayvanlar.filter((h) => {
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
  }, [arama, hayvanlar, seciliDurum]);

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
    });

    setKupeNo('');
    setAd('');
    setTur('İnek');
    setYasAy('');
    setAgirlikKg('');
    setBolum('');
    setDurum('Sağlıklı');
    setNotlar('');
    setHatalar({});
    setFormAcik(false);
    setBasariMesaji('Yeni hayvan kaydı listeye eklendi.');
  };

  return (
    <SafeAreaView style={[styles.container, koyuTema && styles.darkBg]}>
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <View>
            <Text style={[styles.title, koyuTema && styles.lightText]}>Ahır Hayvan Listesi</Text>
            <Text style={[styles.subtitle, koyuTema && styles.mutedText]}>
              Gösterilen: {filtrelenen.length} / {hayvanlar.length} kayıt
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
        renderItem={({ item }) => (
          <Pressable
            style={[styles.card, koyuTema && styles.darkCard]}
            onPress={() => navigation.navigate('HayvanDetay', { hayvanId: item.id })}
          >
            <View style={styles.cardTop}>
              <Text style={[styles.kupeNo, koyuTema && styles.lightText]}>{item.kupeNo}</Text>
              <View style={[styles.badge, { backgroundColor: DURUM_RENKLERI[item.durum] }]}>
                <Text style={styles.badgeText}>{item.durum}</Text>
              </View>
            </View>
            <Text style={[styles.name, koyuTema && styles.lightText]}>
              {item.ad} · {item.tur}
            </Text>
            <Text style={[styles.meta, koyuTema && styles.mutedText]}>
              {item.bolum} | {item.yasAy} ay | {item.agirlikKg} kg
            </Text>
          </Pressable>
        )}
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
  successBox: {
    backgroundColor: '#dcfce7',
    borderColor: '#86efac',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  successText: { color: '#166534', fontWeight: '600', fontSize: 13 },
  formCard: {
    maxHeight: 360,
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
  errorText: { color: '#dc2626', fontSize: 12, fontWeight: '600', marginTop: -4 },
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
  },
  darkCard: { backgroundColor: '#1e293b', borderColor: '#334155' },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  kupeNo: { fontSize: 14, fontWeight: '700', color: '#0f766e' },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  badgeText: { color: '#ffffff', fontSize: 12, fontWeight: '600' },
  name: { fontSize: 17, fontWeight: '600', color: '#1e293b', marginTop: 6 },
  meta: { fontSize: 13, color: '#475569', marginTop: 4 },
});