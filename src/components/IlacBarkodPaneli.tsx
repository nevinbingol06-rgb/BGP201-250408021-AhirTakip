import React, { useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  barkodGecerliMi,
  barkodTemizle,
  IlacBarkodKaydi,
  manuelBarkodKaydet,
} from '../services/ilacBarkodService';

interface Props {
  koyuTema: boolean;
}

export const IlacBarkodPaneli: React.FC<Props> = ({ koyuTema }) => {
  const [barkodKodu, setBarkodKodu] = useState('');
  const [barkodSayisi, setBarkodSayisi] = useState('1');
  const [ilacAdi, setIlacAdi] = useState('');
  const [hataMesaji, setHataMesaji] = useState<string | null>(null);
  const [bilgiMesaji, setBilgiMesaji] = useState<string | null>(null);
  const [kayitlar, setKayitlar] = useState<IlacBarkodKaydi[]>([]);

  const handleKaydet = () => {
    setHataMesaji(null);
    setBilgiMesaji(null);

    const temizBarkod = barkodTemizle(barkodKodu);
    if (!barkodGecerliMi(temizBarkod)) {
      setHataMesaji('Lütfen geçerli bir ilaç barkodu yazın (en az 4 karakter).');
      return;
    }

    const adetSayi = Number(barkodSayisi.replace(',', '.'));
    if (!barkodSayisi.trim() || Number.isNaN(adetSayi) || adetSayi <= 0) {
      setHataMesaji('Barkod sayısı en az 1 olmalıdır.');
      return;
    }

    const guncel = manuelBarkodKaydet(kayitlar, temizBarkod, adetSayi, ilacAdi);
    setKayitlar(guncel);
    setBilgiMesaji(`${temizBarkod} barkodu ve sayısı (${adetSayi}) kaydedildi.`);
    setBarkodKodu('');
    setIlacAdi('');
    setBarkodSayisi('1');
  };

  return (
    <View style={[styles.container, koyuTema && styles.darkBox]}>
      <Text style={[styles.baslik, koyuTema && styles.lightText]}>
        İlaç Barkod & Barkod Sayısı (Manuel)
      </Text>

      <TextInput
        value={barkodKodu}
        onChangeText={(val) => {
          setBarkodKodu(val);
          if (hataMesaji) setHataMesaji(null);
        }}
        placeholder="İlaç barkodunu yazın (örn: 8690001112223)"
        placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
        style={[styles.input, koyuTema && styles.darkInput]}
      />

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

      {hataMesaji && <Text style={styles.hataText}>{hataMesaji}</Text>}
      {bilgiMesaji && <Text style={styles.bilgiText}>{bilgiMesaji}</Text>}

      <Pressable style={styles.kaydetBtn} onPress={handleKaydet}>
        <Text style={styles.kaydetBtnText}>Barkodu ve Sayıyı Kaydet</Text>
      </Pressable>

      <FlatList
        data={kayitlar}
        keyExtractor={(item) => item.id}
        scrollEnabled={false}
        ListEmptyComponent={
          <Text style={[styles.bosMetin, koyuTema && styles.mutedText]}>
            Henüz manuel barkod kaydı girilmedi.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.kayitSatiri, koyuTema && styles.darkSatir]}>
            <View>
              <Text style={[styles.barkodMetin, koyuTema && styles.lightText]}>
                {item.barkod}
              </Text>
              <Text style={[styles.altMetin, koyuTema && styles.mutedText]}>
                {item.ilacAdi}
              </Text>
            </View>
            <Text style={styles.adetRozet}>{`${item.adet} adet`}</Text>
          </View>
        )}
      />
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