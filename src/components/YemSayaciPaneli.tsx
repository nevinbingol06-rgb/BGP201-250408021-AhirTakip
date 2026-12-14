import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  aylikYemStoguAyarla,
  yemAcVeDus,
  yemStokOlustur,
  YemStokKaydi,
  YemTuru,
} from '../services/yemStokService';

interface Props {
  koyuTema: boolean;
}

export const YemSayaciPaneli: React.FC<Props> = ({ koyuTema }) => {
  const [aktifTur, setAktifTur] = useState<YemTuru>('Buzağı Yemi');
  const [stoklar, setStoklar] = useState<Record<YemTuru, YemStokKaydi>>({
    'Buzağı Yemi': yemStokOlustur('Buzağı Yemi', 20),
    'Normal Yem': yemStokOlustur('Normal Yem', 30),
  });

  const [aylikGirdi, setAylikGirdi] = useState('');
  const [acilanGirdi, setAcilanGirdi] = useState('1');
  const [durumMesaji, setDurumMesaji] = useState<string | null>(null);
  const [uyariMesaji, setUyariMesaji] = useState<string | null>(null);

  const aktifStok = stoklar[aktifTur];

  const handleAylikStokKaydet = () => {
    setDurumMesaji(null);
    setUyariMesaji(null);

    const sayi = Number(aylikGirdi.replace(',', '.'));
    if (!aylikGirdi.trim() || Number.isNaN(sayi) || sayi < 0) {
      setUyariMesaji('Aylık alınan yem sayısı için 0 veya üzeri geçerli bir sayı girin.');
      return;
    }

    const guncel = aylikYemStoguAyarla(aktifStok, sayi);
    setStoklar((prev) => ({ ...prev, [aktifTur]: guncel }));
    setAylikGirdi('');
    setDurumMesaji(`${aktifTur} aylık stoğu ${guncel.kalanAdet} adet olarak ayarlandı.`);
  };

  const handleYemAc = () => {
    setDurumMesaji(null);
    setUyariMesaji(null);

    const adet = Number(acilanGirdi.replace(',', '.'));
    if (!acilanGirdi.trim() || Number.isNaN(adet) || adet <= 0) {
      setUyariMesaji('Bugün açılan yem sayısı en az 1 olmalıdır.');
      return;
    }

    const { guncelStok, uyari } = yemAcVeDus(aktifStok, adet);
    setStoklar((prev) => ({ ...prev, [aktifTur]: guncelStok }));
    setUyariMesaji(uyari);
    setDurumMesaji(
      `${aktifTur}: Bugün açılan ${guncelStok.bugunAcilanAdet} · Kalan ${guncelStok.kalanAdet} adet.`
    );
  };

  return (
    <View style={[styles.container, koyuTema && styles.darkBox]}>
      <Text style={[styles.baslik, koyuTema && styles.lightText]}>
        Aylık Yem Stoğu & Günlük Açılan Yem Sayacı
      </Text>

      {/* Yem Türü Seçimi */}
      <View style={styles.turSatir}>
        {(['Buzağı Yemi', 'Normal Yem'] as YemTuru[]).map((tur) => {
          const secili = aktifTur === tur;
          return (
            <Pressable
              key={tur}
              style={[styles.turBtn, secili && styles.turBtnAktif]}
              onPress={() => {
                setAktifTur(tur);
                setDurumMesaji(null);
                setUyariMesaji(null);
              }}
            >
              <Text style={[styles.turBtnText, secili && styles.turBtnTextAktif]}>
                {tur}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Özet Kutuları */}
      <View style={styles.ozetSatir}>
        <View style={[styles.ozetKutu, koyuTema && styles.darkOzetKutu]}>
          <Text style={[styles.ozetEtiket, koyuTema && styles.mutedText]}>Aylık Alınan</Text>
          <Text style={[styles.ozetDeger, koyuTema && styles.lightText]}>
            {aktifStok.aylikAlinanAdet}
          </Text>
        </View>
        <View style={[styles.ozetKutu, koyuTema && styles.darkOzetKutu]}>
          <Text style={[styles.ozetEtiket, koyuTema && styles.mutedText]}>Bugün Açılan</Text>
          <Text style={[styles.ozetDeger, styles.acilanRenk]}>
            {aktifStok.bugunAcilanAdet}
          </Text>
        </View>
        <View style={[styles.ozetKutu, koyuTema && styles.darkOzetKutu]}>
          <Text style={[styles.ozetEtiket, koyuTema && styles.mutedText]}>Kalan Yem</Text>
          <Text style={[styles.ozetDeger, styles.kalanRenk]}>
            {aktifStok.kalanAdet}
          </Text>
        </View>
      </View>

      {/* Günlük Açılan Yem Düşüm Alanı */}
      <View style={styles.islemSatir}>
        <TextInput
          value={acilanGirdi}
          onChangeText={(val) => {
            setAcilanGirdi(val);
            if (uyariMesaji) setUyariMesaji(null);
          }}
          placeholder="Açılan adet"
          keyboardType="number-pad"
          placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
          style={[styles.input, styles.esnek, koyuTema && styles.darkInput]}
        />
        <Pressable style={styles.dusBtn} onPress={handleYemAc}>
          <Text style={styles.btnText}>Yem Aç / Düş</Text>
        </Pressable>
      </View>

      {/* Aylık Alınan Yem Adedi Belirleme Alanı */}
      <View style={styles.islemSatir}>
        <TextInput
          value={aylikGirdi}
          onChangeText={(val) => {
            setAylikGirdi(val);
            if (uyariMesaji) setUyariMesaji(null);
          }}
          placeholder="Bu ay alınan toplam adet"
          keyboardType="number-pad"
          placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
          style={[styles.input, styles.esnek, koyuTema && styles.darkInput]}
        />
        <Pressable style={styles.stokBtn} onPress={handleAylikStokKaydet}>
          <Text style={styles.btnText}>Aylık Stoğu Ayarla</Text>
        </Pressable>
      </View>

      {uyariMesaji && <Text style={styles.uyariText}>{uyariMesaji}</Text>}
      {durumMesaji && <Text style={styles.durumText}>{durumMesaji}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 10,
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
  turSatir: {
    flexDirection: 'row',
    gap: 8,
  },
  turBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
  },
  turBtnAktif: {
    backgroundColor: '#0f766e',
  },
  turBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: '#334155',
  },
  turBtnTextAktif: {
    color: '#ffffff',
  },
  ozetSatir: {
    flexDirection: 'row',
    gap: 8,
  },
  ozetKutu: {
    flex: 1,
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  darkOzetKutu: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
  },
  ozetEtiket: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
  },
  ozetDeger: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    marginTop: 2,
  },
  acilanRenk: {
    color: '#0284c7',
  },
  kalanRenk: {
    color: '#0f766e',
  },
  islemSatir: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  esnek: {
    flex: 1,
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
  darkInput: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    color: '#f8fafc',
  },
  dusBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  stokBtn: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 8,
  },
  btnText: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
  },
  uyariText: {
    color: '#dc2626',
    fontSize: 12,
    fontWeight: '600',
  },
  durumText: {
    color: '#0f766e',
    fontSize: 12,
    fontWeight: '600',
  },
});
