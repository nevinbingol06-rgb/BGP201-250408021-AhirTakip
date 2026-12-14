export interface IlacBarkodKaydi {
  id: string;
  barkod: string;
  ilacAdi: string;
  adet: number;
  guncellemeTarihi: string;
}

export function barkodTemizle(deger: string): string {
  return deger.replace(/\s+/g, '').trim();
}

export function barkodGecerliMi(barkod: string): boolean {
  const temiz = barkodTemizle(barkod);
  return temiz.length >= 4 && temiz.length <= 64;
}

export function manuelBarkodKaydet(
  mevcutKayitlar: ReadonlyArray<IlacBarkodKaydi>,
  hamBarkod: string,
  adet: number,
  ilacAdi?: string
): IlacBarkodKaydi[] {
  const barkod = barkodTemizle(hamBarkod);
  const gecerliAdet = Number.isFinite(adet) && adet >= 0 ? Math.floor(adet) : 0;
  const simdi = new Date().toISOString();

  const varOlanIndex = mevcutKayitlar.findIndex((k) => k.barkod === barkod);

  if (varOlanIndex >= 0) {
    const kopya = [...mevcutKayitlar];
    const mevcut = kopya[varOlanIndex];
    kopya[varOlanIndex] = {
      ...mevcut,
      ilacAdi: ilacAdi?.trim() ? ilacAdi.trim() : mevcut.ilacAdi,
      adet: gecerliAdet,
      guncellemeTarihi: simdi,
    };
    return kopya;
  }

  const yeniKayit: IlacBarkodKaydi = {
    id: `${barkod}-${Date.now()}`,
    barkod,
    ilacAdi: ilacAdi?.trim() || `İlaç (${barkod})`,
    adet: gecerliAdet,
    guncellemeTarihi: simdi,
  };

  return [yeniKayit, ...mevcutKayitlar];
}