import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { BASLANGIC_ASILAR, BASLANGIC_HAYVANLAR } from '../data/ahirVerileri';
import { AsiKaydi, Hayvan, SaglikDurumu, SutKaydi, SutOzeti } from '../types/ahir';
import { db } from './firebase';

function hayvanlarCollection(userId: string) {
  return collection(db, 'users', userId, 'hayvanlar');
}

function asilarCollection(userId: string) {
  return collection(db, 'users', userId, 'asilar');
}

function undefinedAlanlariTemizle(nesne: object): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(nesne as Record<string, unknown>).filter(
      ([, deger]) => deger !== undefined
    )
  );
}

export function bugununTarihAnahtari(date: Date = new Date()): string {
  const yil = date.getFullYear();
  const ay = String(date.getMonth() + 1).padStart(2, '0');
  const gun = String(date.getDate()).padStart(2, '0');
  return `${yil}-${ay}-${gun}`;
}

function tarihAnahtariniGosterimeCevir(tarihStr: string): string {
  const parcalar = tarihStr.split('-');
  if (parcalar.length !== 3) return tarihStr;
  return `${parcalar[2]}.${parcalar[1]}.${parcalar[0]}`;
}

function gunFarkiHesapla(tarihStr: string, bugun: Date): number {
  const [yil, ay, gun] = tarihStr.split('-').map(Number);
  if (!yil || !ay || !gun) return Number.POSITIVE_INFINITY;
  const kayitTarihi = new Date(yil, ay - 1, gun);
  const bugunSifir = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate());
  const msFark = bugunSifir.getTime() - kayitTarihi.getTime();
  return Math.floor(msFark / (1000 * 60 * 60 * 24));
}

function yuzdeDegisimHesapla(simdikiToplam: number, oncekiToplam: number): number | null {
  if (oncekiToplam <= 0) return null;
  const fark = ((simdikiToplam - oncekiToplam) / oncekiToplam) * 100;
  return Number(fark.toFixed(1));
}

export function sutVerimiOzetiHesapla(
  hayvan: Hayvan,
  referansTarih: Date = new Date()
): SutOzeti {
  const kayitlar = hayvan.sutKayitlari ?? [];
  const bugunAnahtar = bugununTarihAnahtari(referansTarih);
  const aktifAyPrefix = `${referansTarih.getFullYear()}-${String(
    referansTarih.getMonth() + 1
  ).padStart(2, '0')}-`;

  const bugunkuKayit = kayitlar.find((k) => k.tarih === bugunAnahtar);
  const siraliKayitlar = [...kayitlar].sort((a, b) => b.tarih.localeCompare(a.tarih));
  const gunlukLitre = bugunkuKayit
    ? bugunkuKayit.litre
    : siraliKayitlar[0]?.litre ?? 0;

  let enCokGunTarih: string | null = null;
  let enCokGunLitre = 0;

  for (const k of kayitlar) {
    if (k.tarih.startsWith(aktifAyPrefix) && k.litre > enCokGunLitre) {
      enCokGunLitre = k.litre;
      enCokGunTarih = tarihAnahtariniGosterimeCevir(k.tarih);
    }
  }

  let buHaftaToplam = 0;
  let oncekiHaftaToplam = 0;

  let buAyToplam = 0;
  let oncekiAyToplam = 0;

  for (const k of kayitlar) {
    const gunFarki = gunFarkiHesapla(k.tarih, referansTarih);
    if (gunFarki >= 0 && gunFarki < 7) {
      buHaftaToplam += k.litre;
    } else if (gunFarki >= 7 && gunFarki < 14) {
      oncekiHaftaToplam += k.litre;
    }

    if (gunFarki >= 0 && gunFarki < 30) {
      buAyToplam += k.litre;
    } else if (gunFarki >= 30 && gunFarki < 60) {
      oncekiAyToplam += k.litre;
    }
  }

  const maxKapasiteLitre = hayvan.tur === 'İnek' ? 35 : 8;
  const dolulukOrani = Math.min(1, Math.max(0.12, gunlukLitre / maxKapasiteLitre));

  return {
    gunlukLitre,
    enCokGunTarih,
    enCokGunLitre,
    haftalikDegisimYuzde: yuzdeDegisimHesapla(buHaftaToplam, oncekiHaftaToplam),
    aylikDegisimYuzde: yuzdeDegisimHesapla(buAyToplam, oncekiAyToplam),
    dolulukOrani,
  };
}

export async function sutVerimiKaydet(
  userId: string,
  hayvan: Hayvan,
  litre: number,
  tarih: string = bugununTarihAnahtari()
): Promise<SutKaydi[]> {
  const mevcutKayitlar = hayvan.sutKayitlari ?? [];
  const guncelListe: SutKaydi[] = [
    ...mevcutKayitlar.filter((k) => k.tarih !== tarih),
    { tarih, litre },
  ].sort((a, b) => a.tarih.localeCompare(b.tarih));

  const docRef = doc(db, 'users', userId, 'hayvanlar', hayvan.id);
  await updateDoc(docRef, { sutKayitlari: guncelListe });
  return guncelListe;
}

export async function hayvanlariGetir(userId: string): Promise<Hayvan[]> {
  const snapshot = await getDocs(hayvanlarCollection(userId));
  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data() as Omit<Hayvan, 'id'>;
    return {
      ...data,
      id: docSnap.id,
      fotoUri: data.fotoUri ?? undefined,
      sutKayitlari: data.sutKayitlari ?? [],
    };
  });
}

export async function hayvanEkle(
  userId: string,
  yeniHayvan: Omit<Hayvan, 'id'>
): Promise<Hayvan> {
  const docRef = doc(hayvanlarCollection(userId));
  const temizVeri: Omit<Hayvan, 'id'> = {
    ...yeniHayvan,
    fotoUri: yeniHayvan.fotoUri ?? undefined,
    sutKayitlari: yeniHayvan.sutKayitlari ?? [],
  };
  const firestoreVerisi = undefinedAlanlariTemizle({
    ...temizVeri,
    fotoUri: yeniHayvan.fotoUri ?? null,
  });
  const kayit: Hayvan = {
    ...temizVeri,
    id: docRef.id,
  };
  await setDoc(docRef, firestoreVerisi);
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
  const temizGuncelVeri = undefinedAlanlariTemizle({
    ...guncelVeri,
    ...(guncelVeri.fotoUri !== undefined
      ? { fotoUri: guncelVeri.fotoUri ?? null }
      : {}),
  });
  await updateDoc(docRef, temizGuncelVeri);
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
  await setDoc(docRef, undefinedAlanlariTemizle(kayit));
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
