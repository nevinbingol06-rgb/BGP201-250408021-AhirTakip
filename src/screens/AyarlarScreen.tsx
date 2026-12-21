import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { signOut } from 'firebase/auth';
import { auth } from '../services/firebase';

interface Props {
  koyuTema: boolean;
  onKoyuTemaDegistir: (val: boolean) => void;
  hatirlaticiAktif: boolean;
  onHatirlaticiDegistir: (val: boolean) => void;
  onCikisYap?: () => Promise<void> | void;
}

export const AyarlarScreen: React.FC<Props> = ({
  koyuTema,
  onKoyuTemaDegistir,
  hatirlaticiAktif,
  onHatirlaticiDegistir,
  onCikisYap,
}) => {
  const [cikisYapiliyor, setCikisYapiliyor] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const handleLogout = () => {
    Alert.alert(
      'Çıkış Yap',
      'Hesabınızdan çıkış yapmak istediğinize emin misiniz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Çıkış Yap',
          style: 'destructive',
          onPress: async () => {
            try {
              setCikisYapiliyor(true);
              if (onCikisYap) {
                await onCikisYap();
              } else {
                await signOut(auth);
              }
            } catch (error) {
              console.error('Çıkış hatası:', error);
              if (mountedRef.current) {
                Alert.alert('Hata', 'Çıkış yapılırken bir sorun oluştu.');
              }
            } finally {
              if (mountedRef.current) {
                setCikisYapiliyor(false);
              }
            }
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, koyuTema && styles.darkBg]}>
      <Text style={[styles.title, koyuTema && styles.lightText]}>Uygulama Ayarları</Text>

      <View style={[styles.rowCard, koyuTema && styles.darkCard]}>
        <Text style={[styles.label, koyuTema && styles.lightText]}>Koyu Tema Görünümü</Text>
        <Switch value={koyuTema} onValueChange={onKoyuTemaDegistir} />
      </View>

      <View style={[styles.rowCard, koyuTema && styles.darkCard]}>
        <Text style={[styles.label, koyuTema && styles.lightText]}>Aşı Hatırlatıcı Uyarıları</Text>
        <Switch value={hatirlaticiAktif} onValueChange={onHatirlaticiDegistir} />
      </View>

      <View style={[styles.infoCard, koyuTema && styles.darkCard]}>
        <Text style={[styles.infoText, koyuTema && styles.mutedText]}>
          Proje: BGP201-250408021-AhirTakip
        </Text>
        <Text style={[styles.infoText, koyuTema && styles.mutedText]}>
          Öğrenci: Nevin Bingöl (250408021)
        </Text>
      </View>

      <TouchableOpacity
        style={[styles.logoutButton, cikisYapiliyor && styles.logoutButtonDisabled]}
        onPress={handleLogout}
        disabled={cikisYapiliyor}
      >
        {cikisYapiliyor ? (
          <ActivityIndicator color="#ffffff" />
        ) : (
          <Text style={styles.logoutText}>Çıkış Yap</Text>
        )}
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f5', padding: 16, gap: 12 },
  darkBg: { backgroundColor: '#0f172a' },
  title: { fontSize: 22, fontWeight: '700', color: '#1e293b', marginBottom: 4 },
  lightText: { color: '#f8fafc' },
  mutedText: { color: '#94a3b8' },
  rowCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  darkCard: { backgroundColor: '#1e293b', borderColor: '#334155' },
  label: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  infoCard: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 6,
  },
  infoText: { fontSize: 14, color: '#475569' },
  logoutButton: {
    backgroundColor: '#dc2626',
    padding: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  logoutButtonDisabled: {
    opacity: 0.65,
  },
  logoutText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});