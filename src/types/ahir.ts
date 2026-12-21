export type HayvanTuru = 'İnek' | 'Buzağı' | 'Koyun' | 'Keçi';
export type SaglikDurumu = 'Sağlıklı' | 'Tedavide' | 'Aşı Bekliyor';

export interface AsiKaydi {
  id: string;
  hayvanId: string;
  kupeNo: string;
  asiAdi: string;
  uygulamaTarihi: string;
  sonrakiTarih: string;
  tamamlandi: boolean;
}

export interface SutKaydi {
  tarih: string; // 'YYYY-MM-DD' formatında (ör: '2026-12-07')
  litre: number;
}

export interface SutOzeti {
  gunlukLitre: number;
  enCokGunTarih: string | null; // ör: '03.12.2026'
  enCokGunLitre: number;
  haftalikDegisimYuzde: number | null; // pozitif: artış, negatif: azalış, null: önceki veri yok
  aylikDegisimYuzde: number | null;
  dolulukOrani: number; // 0..1 arası kazan doluluk oranı
}

export interface Hayvan {
  id: string;
  kupeNo: string;
  ad: string;
  tur: HayvanTuru;
  yasAy: number;
  agirlikKg: number;
  bolum: string;
  durum: SaglikDurumu;
  notlar: string;
  fotoUri?: string;
  sutKayitlari?: SutKaydi[];
}

export interface HavaDurumuBilgisi {
  bolgeAdi: string;
  sicaklikC: number;
  ruzgarKmh: number;
  havaKodu: number;
  durumAciklamasi: string;
  guncellemeSaati: string;
}

export type AnaSekmeParamListesi = {
  HayvanlarSekmesi: undefined;
  AsiTakibiSekmesi: undefined;
  RaporlarSekmesi: undefined;
  AyarlarSekmesi: undefined;
};

export type KokStackParamListesi = {
  AnaSekmeler: undefined;
  HayvanDetay: { hayvanId: string };
};