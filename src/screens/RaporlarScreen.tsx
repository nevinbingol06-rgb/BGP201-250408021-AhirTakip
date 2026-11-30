import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { fetchAhirHavaDurumu } from '../services/api';
import { AsiKaydi, Hayvan, HavaDurumuBilgisi } from '../types/ahir';

interface Props {
  hayvanlar: Hayvan[];
  asilar: AsiKaydi[];
  koyuTema: boolean;
}

export const RaporlarScreen: React.FC<Props> = ({ hayvanlar, asilar, koyuTema }) => {
  const [havaDurumu, setHavaDurumu] = useState<HavaDurumuBilgisi | null>(null);
  const [yukleniyor, setYukleniyor] = useState<boolean>(true);
  const [hataMesaji, setHataMesaji] = useState<string | null>(null);

  const havaDurumunuYukle = useCallback(async () => {
    setYukleniyor(true);
    setHataMesaji(null);
    try {
      const sonuc = await fetchAhirHavaDurumu();
      setHavaDurumu(sonuc);
    } catch (err) {
      const mesaj =
        err instanceof Error ? err.message : 'Dış API verisi alınırken bir hata oluştu.';
      setHataMesaji(mesaj);
    } finally {
      setYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    void havaDurumunuYukle();
  }, [havaDurumunuYukle]);

  const saglikliSayisi = hayvanlar.filter((h) => h.durum === 'Sağlıklı').length;
  const tedavideSayisi = hayvanlar.filter((h) => h.durum === 'Tedavide').length;
  const bekleyenAsiSayisi = asilar.filter((a) => !a.tamamlandi).length;
  const ortalamaAgirlik =
    hayvanlar.length > 0
      ? Math.round(hayvanlar.reduce((acc, h) => acc + h.agirlikKg, 0) / hayvanlar.length)
      : 0;

  return (
    <SafeAreaView style={[styles.container, koyuTema && styles.darkBg]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, koyuTema && styles.lightText]}>Ahır Durum Özeti</Text>

        <View style={styles.grid}>
          <View style={[styles.statCard, koyuTema && styles.darkCard]}>
            <Text style={[styles.statValue, koyuTema && styles.accentText]}>{hayvanlar.length}</Text>
            <Text style={[styles.statLabel, koyuTema && styles.mutedText]}>Toplam Hayvan</Text>
          </View>
          <View style={[styles.statCard, koyuTema && styles.darkCard]}>
            <Text style={[styles.statValue, koyuTema && styles.accentText]}>{saglikliSayisi}</Text>
            <Text style={[styles.statLabel, koyuTema && styles.mutedText]}>Sağlıklı</Text>
          </View>
          <View style={[styles.statCard, koyuTema && styles.darkCard]}>
            <Text style={[styles.statValue, koyuTema && styles.accentText]}>{tedavideSayisi}</Text>
            <Text style={[styles.statLabel, koyuTema && styles.mutedText]}>Tedavide</Text>
          </View>
          <View style={[styles.statCard, koyuTema && styles.darkCard]}>
            <Text style={[styles.statValue, koyuTema && styles.accentText]}>
              {bekleyenAsiSayisi}
            </Text>
            <Text style={[styles.statLabel, koyuTema && styles.mutedText]}>Bekleyen Aşı</Text>
          </View>
        </View>

        <View style={[styles.summaryBox, koyuTema && styles.darkCard]}>
          <Text style={[styles.summaryText, koyuTema && styles.lightText]}>
            Ortalama Ağırlık: {ortalamaAgirlik} kg
          </Text>
        </View>

        <View style={[styles.apiCard, koyuTema && styles.darkCard]}>
          <View style={styles.apiHeader}>
            <Text style={[styles.apiTitle, koyuTema && styles.lightText]}>
              Bölge Hava ve Ortam Verisi (REST API)
            </Text>
            <Pressable style={styles.refreshBtn} onPress={() => void havaDurumunuYukle()}>
              <Text style={styles.refreshBtnText}>Yenile</Text>
            </Pressable>
          </View>

          {yukleniyor && (
            <View style={styles.stateRow}>
              <ActivityIndicator size="small" color="#0f766e" />
              <Text style={[styles.stateText, koyuTema && styles.mutedText]}>
                Hava durumu verileri yükleniyor...
              </Text>
            </View>
          )}

          {!yukleniyor && hataMesaji && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{hataMesaji}</Text>
              <Pressable style={styles.retryBtn} onPress={() => void havaDurumunuYukle()}>
                <Text style={styles.retryBtnText}>Tekrar Dene</Text>
              </Pressable>
            </View>
          )}

          {!yukleniyor && !hataMesaji && havaDurumu && (
            <View style={styles.apiBody}>
              <Text style={[styles.apiLine, koyuTema && styles.lightText]}>
                Bölge: {havaDurumu.bolgeAdi}
              </Text>
              <Text style={[styles.apiLine, koyuTema && styles.lightText]}>
                Sıcaklık: {havaDurumu.sicaklikC}°C · {havaDurumu.durumAciklamasi}
              </Text>
              <Text style={[styles.apiMeta, koyuTema && styles.mutedText]}>
                Rüzgâr: {havaDurumu.ruzgarKmh} km/s · Güncelleme: {havaDurumu.guncellemeSaati}
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f5' },
  darkBg: { backgroundColor: '#0f172a' },
  content: { padding: 16, gap: 14 },
  title: { fontSize: 22, fontWeight: '700', color: '#1e293b' },
  lightText: { color: '#f8fafc' },
  accentText: { color: '#2dd4bf' },
  mutedText: { color: '#94a3b8' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    width: '47%',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  darkCard: { backgroundColor: '#1e293b', borderColor: '#334155' },
  statValue: { fontSize: 26, fontWeight: '800', color: '#0f766e' },
  statLabel: { fontSize: 13, color: '#475569', marginTop: 4 },
  summaryBox: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  summaryText: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  apiCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 10,
  },
  apiHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  apiTitle: { fontSize: 16, fontWeight: '700', color: '#1e293b', flex: 1 },
  refreshBtn: {
    backgroundColor: '#0f766e',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  refreshBtnText: { color: '#ffffff', fontWeight: '600', fontSize: 12 },
  stateRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 6 },
  stateText: { fontSize: 14, color: '#475569' },
  errorBox: {
    backgroundColor: '#fef2f2',
    borderColor: '#fecaca',
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  errorText: { color: '#b91c1c', fontSize: 13, fontWeight: '600' },
  retryBtn: {
    alignSelf: 'flex-start',
    backgroundColor: '#b91c1c',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  retryBtnText: { color: '#ffffff', fontWeight: '600', fontSize: 12 },
  apiBody: { gap: 4 },
  apiLine: { fontSize: 15, fontWeight: '600', color: '#1e293b' },
  apiMeta: { fontSize: 12, color: '#475569', marginTop: 2 },
});
