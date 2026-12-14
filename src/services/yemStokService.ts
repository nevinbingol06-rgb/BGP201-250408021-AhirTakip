export type YemTuru = 'Buzağı Yemi' | 'Normal Yem';

export interface YemStokKaydi {
  tur: YemTuru;
  aylikAlinanAdet: number;
  kalanAdet: number;
  bugunAcilanAdet: number;
  sonGuncellemeTarihi: string;
}

export function yemStokOlustur(
  tur: YemTuru,
  aylikAlinanAdet: number
): YemStokKaydi {
  const temizAdet = Math.max(0, Math.floor(aylikAlinanAdet));
  return {
    tur,
    aylikAlinanAdet: temizAdet,
    kalanAdet: temizAdet,
    bugunAcilanAdet: 0,
    sonGuncellemeTarihi: new Date().toISOString(),
  };
}

export function aylikYemStoguAyarla(
  mevcut: YemStokKaydi,
  yeniAylikAdet: number
): YemStokKaydi {
  const temizAdet = Math.max(0, Math.floor(yeniAylikAdet));
  return {
    ...mevcut,
    aylikAlinanAdet: temizAdet,
    kalanAdet: temizAdet,
    bugunAcilanAdet: 0,
    sonGuncellemeTarihi: new Date().toISOString(),
  };
}

export function yemAcVeDus(
  mevcut: YemStokKaydi,
  acilanAdet: number
): { guncelStok: YemStokKaydi; uyari: string | null } {
  const dusulecek = Math.max(1, Math.floor(acilanAdet));

  if (mevcut.kalanAdet <= 0) {
    return {
      guncelStok: mevcut,
      uyari: `${mevcut.tur} stoğu tükendi (0 kaldı). Yeni aylık alım girin.`,
    };
  }

  const yeniKalan = Math.max(0, mevcut.kalanAdet - dusulecek);
  const gercekDusulen = mevcut.kalanAdet - yeniKalan;

  return {
    guncelStok: {
      ...mevcut,
      kalanAdet: yeniKalan,
      bugunAcilanAdet: mevcut.bugunAcilanAdet + gercekDusulen,
      sonGuncellemeTarihi: new Date().toISOString(),
    },
    uyari:
      yeniKalan === 0
        ? `${mevcut.tur} stoğu bu işlemle bitti!`
        : yeniKalan <= 3
          ? `Dikkat: ${mevcut.tur} stoğu azaldı (${yeniKalan} adet kaldı).`
          : null,
  };
}