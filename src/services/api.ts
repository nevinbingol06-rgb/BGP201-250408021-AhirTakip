import { HavaDurumuBilgisi } from '../types/ahir';

interface OpenMeteoResponse {
  current?: {
    temperature_2m?: number;
    wind_speed_10m?: number;
    weather_code?: number;
    time?: string;
  };
}

function havaKodunuAcikla(kod: number): string {
  if (kod === 0) return 'Açık / Güneşli';
  if (kod >= 1 && kod <= 3) return 'Parçalı Bulutlu';
  if (kod === 45 || kod === 48) return 'Sisli';
  if ((kod >= 51 && kod <= 67) || (kod >= 80 && kod <= 82)) return 'Yağmurlu';
  if ((kod >= 71 && kod <= 77) || kod === 85 || kod === 86) return 'Karlı';
  if (kod >= 95) return 'Gök Gürültülü Sağanak';
  return 'Değişken';
}

export async function fetchAhirHavaDurumu(
  enlem = 39.9334,
  boylam = 32.8597,
  bolgeAdi = 'Ankara Çiftlik Bölgesi'
): Promise<HavaDurumuBilgisi> {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${enlem}&longitude=${boylam}` +
    `¤t=temperature_2m,wind_speed_10m,weather_code&timezone=auto`;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Hava durumu servisi yanıt vermedi (HTTP ${response.status}).`);
  }

  const veri = (await response.json()) as OpenMeteoResponse;
  const current = veri.current;

  if (
    current === undefined ||
    typeof current.temperature_2m !== 'number' ||
    typeof current.wind_speed_10m !== 'number'
  ) {
    throw new Error('Hava durumu verisi beklenen formatta gelmedi.');
  }

  const kod = typeof current.weather_code === 'number' ? current.weather_code : 0;

  return {
    bolgeAdi,
    sicaklikC: current.temperature_2m,
    ruzgarKmh: current.wind_speed_10m,
    havaKodu: kod,
    durumAciklamasi: havaKodunuAcikla(kod),
    guncellemeSaati: current.time ?? new Date().toLocaleTimeString('tr-TR'),
  };
}
