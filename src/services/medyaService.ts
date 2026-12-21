import { Alert, Linking } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export interface SecilenFotoSonucu {
  uri: string;
  base64?: string;
  width?: number;
  height?: number;
}

function izinReddiUyarisi(kaynak: 'Kamera' | 'Galeri'): void {
  Alert.alert(
    `${kaynak} İzni Gerekli`,
    `${kaynak} erişimi reddedildi. Fotoğraf eklemek için cihaz ayarlarından izin verin.`,
    [
      { text: 'Vazgeç', style: 'cancel' },
      { text: 'Ayarları Aç', onPress: () => void Linking.openSettings() },
    ]
  );
}

export async function galeridenFotoSec(): Promise<SecilenFotoSonucu | null> {
  try {
    const izin = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!izin.granted) {
      izinReddiUyarisi('Galeri');
      return null;
    }

    const sonuc = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      base64: true,
    });

    if (sonuc.canceled || sonuc.assets.length === 0) {
      return null;
    }

    const asset = sonuc.assets[0];
    return {
      uri: asset.uri,
      base64: asset.base64 ?? undefined,
      width: asset.width,
      height: asset.height,
    };
  } catch {
    Alert.alert('Hata', 'Galeriden fotoğraf seçilirken bir sorun oluştu.');
    return null;
  }
}

export async function kameradanFotoCek(): Promise<SecilenFotoSonucu | null> {
  try {
    const izin = await ImagePicker.requestCameraPermissionsAsync();
    if (!izin.granted) {
      izinReddiUyarisi('Kamera');
      return null;
    }

    const sonuc = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
      base64: true,
    });

    if (sonuc.canceled || sonuc.assets.length === 0) {
      return null;
    }

    const asset = sonuc.assets[0];
    return {
      uri: asset.uri,
      base64: asset.base64 ?? undefined,
      width: asset.width,
      height: asset.height,
    };
  } catch {
    Alert.alert('Hata', 'Kamera açılırken bir sorun oluştu.');
    return null;
  }
}