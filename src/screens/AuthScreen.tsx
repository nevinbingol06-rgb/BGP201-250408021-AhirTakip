import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FirebaseError } from 'firebase/app';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import { auth } from '../services/firebase';

interface Props {
  koyuTema?: boolean;
}

function authHatasiTurkce(err: unknown): string {
  if (err instanceof FirebaseError) {
    switch (err.code) {
      case 'auth/invalid-email':
        return 'Geçerli bir e-posta adresi girin.';
      case 'auth/user-not-found':
      case 'auth/wrong-password':
      case 'auth/invalid-credential':
        return 'E-posta veya şifre hatalı.';
      case 'auth/email-already-in-use':
        return 'Bu e-posta adresi zaten kayıtlı.';
      case 'auth/weak-password':
        return 'Şifre en az 6 karakter olmalıdır.';
      case 'auth/network-request-failed':
        return 'İnternet bağlantısı kurulamadı.';
      default:
        return 'Kimlik doğrulama sırasında bir hata oluştu.';
    }
  }
  return 'Beklenmeyen bir hata oluştu.';
}

export const AuthScreen: React.FC<Props> = ({ koyuTema = false }) => {
  const [kayitModu, setKayitModu] = useState(false);
  const [eposta, setEposta] = useState('');
  const [sifre, setSifre] = useState('');
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);

  const handleSubmit = async () => {
    setHata(null);
    const temizEposta = eposta.trim();

    if (!temizEposta || !temizEposta.includes('@')) {
      setHata('Geçerli bir e-posta adresi girin.');
      return;
    }
    if (sifre.length < 6) {
      setHata('Şifre en az 6 karakter olmalıdır.');
      return;
    }

    setYukleniyor(true);
    try {
      if (kayitModu) {
        await createUserWithEmailAndPassword(auth, temizEposta, sifre);
      } else {
        await signInWithEmailAndPassword(auth, temizEposta, sifre);
      }
    } catch (err) {
      setHata(authHatasiTurkce(err));
    } finally {
      setYukleniyor(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, koyuTema && styles.darkBg]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.inner}
      >
        <View style={[styles.card, koyuTema && styles.darkCard]}>
          <Text style={[styles.title, koyuTema && styles.lightText]}>Ahır Takip</Text>
          <Text style={[styles.subtitle, koyuTema && styles.mutedText]}>
            {kayitModu
              ? 'Yeni hesap oluşturarak sürü ve süt verilerini buluta kaydedin.'
              : 'Firestore kayıtlarınıza erişmek için giriş yapın.'}
          </Text>

          <View style={styles.tabRow}>
            <Pressable
              style={[styles.tabBtn, !kayitModu && styles.tabBtnActive]}
              onPress={() => {
                setKayitModu(false);
                setHata(null);
              }}
            >
              <Text style={[styles.tabText, !kayitModu && styles.tabTextActive]}>
                Giriş Yap
              </Text>
            </Pressable>
            <Pressable
              style={[styles.tabBtn, kayitModu && styles.tabBtnActive]}
              onPress={() => {
                setKayitModu(true);
                setHata(null);
              }}
            >
              <Text style={[styles.tabText, kayitModu && styles.tabTextActive]}>
                Kayıt Ol
              </Text>
            </Pressable>
          </View>

          <TextInput
            value={eposta}
            onChangeText={setEposta}
            placeholder="E-posta adresi"
            placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
            autoCapitalize="none"
            keyboardType="email-address"
            style={[styles.input, koyuTema && styles.darkInput]}
          />

          <TextInput
            value={sifre}
            onChangeText={setSifre}
            placeholder="Şifre (en az 6 karakter)"
            placeholderTextColor={koyuTema ? '#94a3b8' : '#64748b'}
            secureTextEntry
            style={[styles.input, koyuTema && styles.darkInput]}
          />

          {hata && <Text style={styles.errorText}>{hata}</Text>}

          <Pressable
            style={[styles.submitBtn, yukleniyor && styles.disabledBtn]}
            disabled={yukleniyor}
            onPress={handleSubmit}
          >
            {yukleniyor ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.submitText}>
                {kayitModu ? 'Kayıt Ol' : 'Giriş Yap'}
              </Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f4f6f5' },
  darkBg: { backgroundColor: '#0f172a' },
  inner: { flex: 1, justifyContent: 'center', padding: 20 },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 12,
  },
  darkCard: { backgroundColor: '#1e293b', borderColor: '#334155' },
  title: { fontSize: 24, fontWeight: '800', color: '#0f766e' },
  subtitle: { fontSize: 13, color: '#475569', lineHeight: 18 },
  lightText: { color: '#f8fafc' },
  mutedText: { color: '#94a3b8' },
  tabRow: { flexDirection: 'row', gap: 8, marginTop: 4 },
  tabBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: '#e2e8f0',
    alignItems: 'center',
  },
  tabBtnActive: { backgroundColor: '#0f766e' },
  tabText: { fontWeight: '700', color: '#334155', fontSize: 13 },
  tabTextActive: { color: '#ffffff' },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    color: '#0f172a',
  },
  darkInput: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    color: '#f8fafc',
  },
  errorText: { color: '#dc2626', fontSize: 12, fontWeight: '600' },
  submitBtn: {
    backgroundColor: '#0284c7',
    paddingVertical: 13,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 4,
  },
  submitText: { color: '#ffffff', fontWeight: '700', fontSize: 15 },
  disabledBtn: { opacity: 0.65 },
});
