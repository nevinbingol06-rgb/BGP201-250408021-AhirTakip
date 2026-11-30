import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { loginWithEmail, registerWithEmail } from '../services/authService';

interface GirisScreenProps {
  onAuthSuccess?: () => void;
}

export default function GirisScreen({ onAuthSuccess }: GirisScreenProps) {
  const [isRegisterMode, setIsRegisterMode] = useState<boolean>(false);
  const [displayName, setDisplayName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const validateForm = (): string | null => {
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      return 'Lütfen e-posta adresinizi girin.';
    }
    if (!trimmedEmail.includes('@')) {
      return 'Lütfen geçerli bir e-posta adresi girin.';
    }
    if (!password) {
      return 'Lütfen şifrenizi girin.';
    }
    if (isRegisterMode && password.length < 6) {
      return 'Kayıt için şifre en az 6 karakter olmalıdır.';
    }
    return null;
  };

  const handleSubmit = async (): Promise<void> => {
    setErrorMessage(null);
    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    setLoading(true);
    try {
      if (isRegisterMode) {
        await registerWithEmail(email, password, displayName);
      } else {
        await loginWithEmail(email, password);
      }
      onAuthSuccess?.();
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'İşlem sırasında beklenmeyen bir hata oluştu.';
      setErrorMessage(message);
    } finally {
      setLoading(false);
    }
  };

  const toggleMode = (): void => {
    setIsRegisterMode((prev) => !prev);
    setErrorMessage(null);
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.card}>
          <Text style={styles.title}>Ahır Takip</Text>
          <Text style={styles.subtitle}>
            {isRegisterMode
              ? 'Yeni hesap oluşturarak sürü ve aşı kayıtlarını yönetin'
              : 'Hesabınıza giriş yapın'}
          </Text>

          <View style={styles.modeSwitch}>
            <TouchableOpacity
              style={[styles.modeButton, !isRegisterMode && styles.modeButtonActive]}
              onPress={() => isRegisterMode && toggleMode()}
              disabled={loading}
            >
              <Text style={[styles.modeText, !isRegisterMode && styles.modeTextActive]}>
                Giriş Yap
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.modeButton, isRegisterMode && styles.modeButtonActive]}
              onPress={() => !isRegisterMode && toggleMode()}
              disabled={loading}
            >
              <Text style={[styles.modeText, isRegisterMode && styles.modeTextActive]}>
                Kayıt Ol
              </Text>
            </TouchableOpacity>
          </View>

          {isRegisterMode && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Ad Soyad (İsteğe Bağlı)</Text>
              <TextInput
                style={styles.input}
                placeholder="Örn: Ahmet Yılmaz"
                placeholderTextColor="#8A94A6"
                value={displayName}
                onChangeText={setDisplayName}
                autoCapitalize="words"
                editable={!loading}
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>E-posta</Text>
            <TextInput
              style={styles.input}
              placeholder="ornek@eposta.com"
              placeholderTextColor="#8A94A6"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!loading}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Şifre</Text>
            <TextInput
              style={styles.input}
              placeholder="En az 6 karakter"
              placeholderTextColor="#8A94A6"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              autoCapitalize="none"
              editable={!loading}
            />
          </View>

          {errorMessage && (
            <View style={styles.errorBox}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          )}

          <TouchableOpacity
            style={[styles.submitButton, loading && styles.submitButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>
                {isRegisterMode ? 'Kayıt Ol' : 'Giriş Yap'}
              </Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F6F8',
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 22,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
  },
  title: {
    fontSize: 26,
    fontWeight: '700',
    color: '#1B2A4A',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#5A677D',
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 20,
  },
  modeSwitch: {
    flexDirection: 'row',
    backgroundColor: '#EEF2F6',
    borderRadius: 10,
    padding: 4,
    marginBottom: 18,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  modeButtonActive: {
    backgroundColor: '#2E7D32',
  },
  modeText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4A5568',
  },
  modeTextActive: {
    color: '#FFFFFF',
  },
  inputGroup: {
    marginBottom: 14,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: '#2D3748',
    marginBottom: 6,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1A202C',
    backgroundColor: '#FAFBFC',
  },
  errorBox: {
    backgroundColor: '#FDECEC',
    borderWidth: 1,
    borderColor: '#F5C2C7',
    borderRadius: 8,
    padding: 10,
    marginBottom: 14,
  },
  errorText: {
    color: '#842029',
    fontSize: 13,
    fontWeight: '500',
  },
  submitButton: {
    backgroundColor: '#2E7D32',
    borderRadius: 8,
    paddingVertical: 13,
    alignItems: 'center',
    marginTop: 4,
  },
  submitButtonDisabled: {
    opacity: 0.7,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
