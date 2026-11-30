import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { BASLANGIC_ASILAR, BASLANGIC_HAYVANLAR } from '../data/ahirVerileri';
import { AsiKaydi, Hayvan, SaglikDurumu } from '../types/ahir';
import { db } from './firebase';

function hayvanlarCollection(userId: string) {
  return collection(db, 'users', userId, 'hayvanlar');
}

function asilarCollection(userId: string) {
  return collection(db, 'users', userId, 'asilar');
}

export async function hayvanlariGetir(userId: string): Promise<Hayvan[]> {
  const snapshot = await getDocs(hayvanlarCollection(userId));
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data() as Omit<Hayvan, 'id'>;
    return {
      ...data,
      id: docSnap.id,
    };
  });
}

export async function hayvanEkle(
  userId: string,
  yeniHayvan: Omit<Hayvan, 'id'>
): Promise<Hayvan> {
  const docRef = doc(hayvanlarCollection(userId));
  const kayit: Hayvan = {
    ...yeniHayvan,
    id: docRef.id,
  };
  await setDoc(docRef, yeniHayvan);
  return kayit;
}

export async function hayvanDurumuGuncelle(
  userId: string,
  hayvanId: string,
  durum: SaglikDurumu
): Promise<void> {
  const docRef = doc(db, 'users', userId, 'hayvanlar', hayvanId);
  await updateDoc(docRef, { durum });
}

export async function hayvanGuncelle(
  userId: string,
  hayvanId: string,
  guncelVeri: Partial<Omit<Hayvan, 'id'>>
): Promise<void> {
  const docRef = doc(db, 'users', userId, 'hayvanlar', hayvanId);
  await updateDoc(docRef, guncelVeri);
}

export async function hayvanSil(userId: string, hayvanId: string): Promise<void> {
  const docRef = doc(db, 'users', userId, 'hayvanlar', hayvanId);
  await deleteDoc(docRef);
}

export async function asilariGetir(userId: string): Promise<AsiKaydi[]> {
  const snapshot = await getDocs(asilarCollection(userId));
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data() as Omit<AsiKaydi, 'id'>;
    return {
      ...data,
      id: docSnap.id,
    };
  });
}

export async function asiEkle(
  userId: string,
  yeniAsi: Omit<AsiKaydi, 'id'>
): Promise<AsiKaydi> {
  const docRef = doc(asilarCollection(userId));
  const kayit: AsiKaydi = {
    ...yeniAsi,
    id: docRef.id,
  };
  await setDoc(docRef, yeniAsi);
  return kayit;
}

export async function asiTamamlandiDegistir(
  userId: string,
  asiId: string,
  tamamlandi: boolean
): Promise<void> {
  const docRef = doc(db, 'users', userId, 'asilar', asiId);
  await updateDoc(docRef, { tamamlandi });
}

export async function asiSil(userId: string, asiId: string): Promise<void> {
  const docRef = doc(db, 'users', userId, 'asilar', asiId);
  await deleteDoc(docRef);
}

export async function baslangicVerileriniYukle(userId: string): Promise<{
  hayvanlar: Hayvan[];
  asilar: AsiKaydi[];
}> {
  const mevcutHayvanlar = await hayvanlariGetir(userId);
  const mevcutAsilar = await asilariGetir(userId);

  let hayvanlar = mevcutHayvanlar;
  let asilar = mevcutAsilar;

  if (mevcutHayvanlar.length === 0) {
    const eklenenHayvanlar: Hayvan[] = [];
    for (const h of BASLANGIC_HAYVANLAR) {
      const { id: _eskiId, ...veri } = h;
      const kaydedilen = await hayvanEkle(userId, veri);
      eklenenHayvanlar.push(kaydedilen);
    }
    hayvanlar = eklenenHayvanlar;
  }

  if (mevcutAsilar.length === 0) {
    const eklenenAsilar: AsiKaydi[] = [];
    for (const a of BASLANGIC_ASILAR) {
      const { id: _eskiId, ...veri } = a;
      const kaydedilen = await asiEkle(userId, veri);
      eklenenAsilar.push(kaydedilen);
    }
    asilar = eklenenAsilar;
  }

  return { hayvanlar, asilar };
} 
