import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from '../services/firebase';
import {
  asiTamamlandiDegistir,
  baslangicVerileriniYukle,
  hayvanDurumuGuncelle,
  hayvanEkle,
  hayvanSil,
  sutVerimiKaydet,
} from '../services/firestoreService';
import GirisScreen from '../screens/GirisScreen';
import {
  AnaSekmeParamListesi,
  AsiKaydi,
  Hayvan,
  KokStackParamListesi,
  SaglikDurumu,
} from '../types/ahir';
import { HayvanListesiScreen } from '../screens/HayvanListesiScreen';
import { HayvanDetayScreen } from '../screens/HayvanDetayScreen';
import { AsiTakibiScreen } from '../screens/AsiTakibiScreen';
import { RaporlarScreen } from '../screens/RaporlarScreen';
import { AyarlarScreen } from '../screens/AyarlarScreen';

const Stack = createNativeStackNavigator<KokStackParamListesi>();
const Tab = createBottomTabNavigator<AnaSekmeParamListesi>();

interface SekmelerProps {
  userId: string;
  hayvanlar: Hayvan[];
  asilar: AsiKaydi[];
  koyuTema: boolean;
  hatirlaticiAktif: boolean;
  onHayvanEkle: (yeniHayvan: Omit<Hayvan, 'id'>) => Promise<void>;
  onHayvanSil: (hayvanId: string) => Promise<void>;
  onSutKaydet: (hayvanId: string, litre: number) => Promise<void>;
  onAsiDegistir: (asiId: string) => Promise<void>;
  onKoyuTemaDegistir: (aktif: boolean) => void;
  onHatirlaticiDegistir: (aktif: boolean) => void;
  onCikisYap: () => Promise<void>;
}

const Sekmeler: React.FC<SekmelerProps> = ({
  userId,
  hayvanlar,
  asilar,
  koyuTema,
  hatirlaticiAktif,
  onHayvanEkle,
  onHayvanSil,
  onSutKaydet,
  onAsiDegistir,
  onKoyuTemaDegistir,
  onHatirlaticiDegistir,
  onCikisYap,
}) => (
  <Tab.Navigator
    screenOptions={{
      headerShown: false,
      tabBarActiveTintColor: '#0f766e',
      tabBarInactiveTintColor: '#64748b',
      tabBarStyle: {
        backgroundColor: koyuTema ? '#1e293b' : '#ffffff',
        borderTopColor: koyuTema ? '#334155' : '#e2e8f0',
      },
    }}
  >
    <Tab.Screen name="HayvanlarSekmesi" options={{ title: 'Hayvanlar' }}>
      {() => (
        <HayvanListesiScreen
          userId={userId}
          hayvanlar={hayvanlar}
          onHayvanEkle={onHayvanEkle}
          onHayvanSil={onHayvanSil}
          onSutKaydet={onSutKaydet}
          koyuTema={koyuTema}
        />
      )}
    </Tab.Screen>
    <Tab.Screen name="AsiTakibiSekmesi" options={{ title: 'Aşı Takibi' }}>
      {() => (
        <AsiTakibiScreen
          asilar={asilar}
          onAsiDegistir={onAsiDegistir}
          koyuTema={koyuTema}
        />
      )}
    </Tab.Screen>
    <Tab.Screen name="RaporlarSekmesi" options={{ title: 'Raporlar' }}>
      {() => <RaporlarScreen hayvanlar={hayvanlar} asilar={asilar} koyuTema={koyuTema} />}
    </Tab.Screen>
    <Tab.Screen name="AyarlarSekmesi" options={{ title: 'Ayarlar' }}>
      {() => (
        <AyarlarScreen
          koyuTema={koyuTema}
          onKoyuTemaDegistir={onKoyuTemaDegistir}
          hatirlaticiAktif={hatirlaticiAktif}
          onHatirlaticiDegistir={onHatirlaticiDegistir}
          onCikisYap={onCikisYap}
        />
      )}
    </Tab.Screen>
  </Tab.Navigator>
);

export const AhirNavigator: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [dataLoading, setDataLoading] = useState<boolean>(false);

  const [hayvanlar, setHayvanlar] = useState<Hayvan[]>([]);
  const [asilar, setAsilar] = useState<AsiKaydi[]>([]);
  const [koyuTema, setKoyuTema] = useState<boolean>(false);
  const [hatirlaticiAktif, setHatirlaticiAktif] = useState<boolean>(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);

      if (!currentUser) {
        setHayvanlar([]);
        setAsilar([]);
        setDataLoading(false);
        return;
      }

      setDataLoading(true);
      try {
        const veriler = await baslangicVerileriniYukle(currentUser.uid);
        setHayvanlar(veriler.hayvanlar);
        setAsilar(veriler.asilar);
      } catch {
        Alert.alert('Hata', 'Veriler buluttan yüklenirken bir sorun oluştu.');
      } finally {
        setDataLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  const handleHayvanEkle = async (yeniHayvan: Omit<Hayvan, 'id'>) => {
    if (!user) return;
    try {
      const kaydedilen = await hayvanEkle(user.uid, yeniHayvan);
      setHayvanlar((prev) => [kaydedilen, ...prev]);
    } catch {
      Alert.alert('Hata', 'Hayvan kaydı eklenemedi.');
    }
  };

  const handleHayvanSil = async (hayvanId: string) => {
    if (!user) return;
    try {
      await hayvanSil(user.uid, hayvanId);
      setHayvanlar((prev) => prev.filter((h) => h.id !== hayvanId));
    } catch {
      Alert.alert('Hata', 'Hayvan kaydı silinemedi.');
    }
  };

  const handleSutKaydet = async (hayvanId: string, litre: number) => {
    if (!user) return;
    const hedefHayvan = hayvanlar.find((h) => h.id === hayvanId);
    if (!hedefHayvan) return;

    try {
      const guncelKayitlar = await sutVerimiKaydet(user.uid, hedefHayvan, litre);
      setHayvanlar((prev) =>
        prev.map((h) => (h.id === hayvanId ? { ...h, sutKayitlari: guncelKayitlar } : h))
      );
    } catch {
      Alert.alert('Hata', 'Süt verimi kaydedilemedi.');
    }
  };

  const handleDurumGuncelle = async (hayvanId: string, yeniDurum: SaglikDurumu) => {
    if (!user) return;
    try {
      await hayvanDurumuGuncelle(user.uid, hayvanId, yeniDurum);
      setHayvanlar((prev) =>
        prev.map((h) => (h.id === hayvanId ? { ...h, durum: yeniDurum } : h))
      );
    } catch {
      Alert.alert('Hata', 'Sağlık durumu güncellenemedi.');
    }
  };

  const handleAsiDegistir = async (asiId: string) => {
    if (!user) return;
    const mevcutAsi = asilar.find((a) => a.id === asiId);
    if (!mevcutAsi) return;

    const yeniDurum = !mevcutAsi.tamamlandi;
    try {
      await asiTamamlandiDegistir(user.uid, asiId, yeniDurum);
      setAsilar((prev) =>
        prev.map((a) => (a.id === asiId ? { ...a, tamamlandi: yeniDurum } : a))
      );
    } catch {
      Alert.alert('Hata', 'Aşı durumu güncellenemedi.');
    }
  };

  const handleCikisYap = async () => {
    try {
      await signOut(auth);
    } catch {
      Alert.alert('Hata', 'Çıkış yapılırken bir sorun oluştu.');
    }
  };

  if (authLoading || (user && dataLoading)) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#0f766e" />
      </View>
    );
  }

  if (!user) {
    return <GirisScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="AnaSekmeler" options={{ headerShown: false }}>
          {() => (
            <Sekmeler
              userId={user.uid}
              hayvanlar={hayvanlar}
              asilar={asilar}
              koyuTema={koyuTema}
              hatirlaticiAktif={hatirlaticiAktif}
              onHayvanEkle={handleHayvanEkle}
              onHayvanSil={handleHayvanSil}
              onSutKaydet={handleSutKaydet}
              onAsiDegistir={handleAsiDegistir}
              onKoyuTemaDegistir={setKoyuTema}
              onHatirlaticiDegistir={setHatirlaticiAktif}
              onCikisYap={handleCikisYap}
            />
          )}
        </Stack.Screen>
        <Stack.Screen name="HayvanDetay" options={{ title: 'Hayvan Detayı' }}>
          {() => (
            <HayvanDetayScreen
              hayvanlar={hayvanlar}
              onDurumGuncelle={handleDurumGuncelle}
              koyuTema={koyuTema}
            />
          )}
        </Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F4F6F8',
  },
});