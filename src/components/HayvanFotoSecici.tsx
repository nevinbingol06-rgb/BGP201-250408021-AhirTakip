import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { galeridenFotoSec, kameradanFotoCek } from '../services/medyaService';

interface Props {
  fotoUri?: string;
  onFotoDegistir: (uri?: string) => void;
  koyuTema: boolean;
}

export const HayvanFotoSecici: React.FC<Props> = ({
  fotoUri,
  onFotoDegistir,
  koyuTema,
}) => {
  const handleKamera = async () => {
    const sonuc = await kameradanFotoCek();
    if (sonuc) {
      onFotoDegistir(sonuc.uri);
    }
  };

  const handleGaleri = async () => {
    const sonuc = await galeridenFotoSec();
    if (sonuc) {
      onFotoDegistir(sonuc.uri);
    }
  };

  return (
    <View style={[styles.kutu, koyuTema && styles.kutuDark]}>
      <Text style={[styles.baslik, koyuTema && styles.metinAcik]}>
        Hayvan Fotoğrafı (Kamera / Galeri)
      </Text>

      <View style={styles.butonSatir}>
        <Pressable style={styles.buton} onPress={handleKamera}>
          <Text style={styles.butonMetin}>Kamera</Text>
        </Pressable>

        <Pressable style={styles.buton} onPress={handleGaleri}>
          <Text style={styles.butonMetin}>Galeri</Text>
        </Pressable>

        {fotoUri && (
          <Pressable style={styles.silButon} onPress={() => onFotoDegistir(undefined)}>
            <Text style={styles.silMetin}>Kaldır</Text>
          </Pressable>
        )}
      </View>

      {fotoUri ? (
        <Image source={{ uri: fotoUri }} style={styles.onizleme} resizeMode="cover" />
      ) : (
        <Text style={[styles.bosNot, koyuTema && styles.metinSoluk]}>
          Henüz fotoğraf seçilmedi.
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  kutu: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    padding: 10,
    gap: 8,
    backgroundColor: '#f8fafc',
  },
  kutuDark: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
  },
  baslik: {
    fontSize: 13,
    fontWeight: '700',
    color: '#1e293b',
  },
  metinAcik: {
    color: '#f8fafc',
  },
  metinSoluk: {
    color: '#94a3b8',
  },
  butonSatir: {
    flexDirection: 'row',
    gap: 8,
  },
  buton: {
    flex: 1,
    backgroundColor: '#0f766e',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
  },
  butonMetin: {
    color: '#ffffff',
    fontWeight: '700',
    fontSize: 12,
  },
  silButon: {
    backgroundColor: '#fee2e2',
    paddingHorizontal: 12,
    justifyContent: 'center',
    borderRadius: 8,
  },
  silMetin: {
    color: '#b91c1c',
    fontWeight: '700',
    fontSize: 12,
  },
  onizleme: {
    width: '100%',
    height: 160,
    borderRadius: 10,
  },
  bosNot: {
    fontSize: 12,
    color: '#64748b',
  },
});