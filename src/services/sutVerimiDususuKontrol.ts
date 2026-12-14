export interface SutKaydiVerisi {
  tarih: string; // Örn: '2026-12-14' veya ISO tarih metni
  litre: number;
}

export interface SutDususuSonucu {
  uyariVar: boolean;
  sonLitre: number;
  ortalamaLitre: number;
  dususYuzdesi: number; // Örn: 28.5 (%28.5 düşüş)
  mesaj: string;
}

const DUSUS_ESIGI_YUZDE = 20; // Ortalamanın %20 ve üzerinde düşüşte uyarı ver
const MIN_GECMIS_KAYIT = 2; // Yanıltıcı tek kayıtlı uyarısını önlemek için en az 2 kayıt

function tarihDegerineCevir(tarihStr: string): number {
  const zaman = Date.parse(tarihStr);
  if (!Number.isNaN(zaman)) {
    return zaman;
  }
  // GG.AA.YYYY formatı gelirse destekle
  const parcalar = tarihStr.split('.');
  if (parcalar.length === 3) {
    const [gun, ay, yil] = parcalar;
    const alternatif = Date.parse(`${yil}-${ay}-${gun}`);
    if (!Number.isNaN(alternatif)) {
      return alternatif;
    }
  }
  return 0;
}

export function sutVerimiDususuKontrolEt(
  kayitlar: ReadonlyArray<SutKaydiVerisi>
): SutDususuSonucu {
  if (kayitlar.length < MIN_GECMIS_KAYIT) {
    return {
      uyariVar: false,
      sonLitre: kayitlar[0]?.litre ?? 0,
      ortalamaLitre: kayitlar[0]?.litre ?? 0,
      dususYuzdesi: 0,
      mesaj: '',
    };
  }

  const sirali = [...kayitlar].sort(
    (a, b) => tarihDegerineCevir(b.tarih) - tarihDegerineCevir(a.tarih)
  );

  const sonKayit = sirali[0];
  const gecmisKayitlar = sirali.slice(1);

  const gecmisToplam = gecmisKayitlar.reduce((acc, item) => acc + item.litre, 0);
  const ortalamaLitre = gecmisToplam / gecmisKayitlar.length;

  if (ortalamaLitre <= 0) {
    return {
      uyariVar: false,
      sonLitre: sonKayit.litre,
      ortalamaLitre: 0,
      dususYuzdesi: 0,
      mesaj: '',
    };
  }

  const farkLitre = ortalamaLitre - sonKayit.litre;
  const dususYuzdesi = (farkLitre / ortalamaLitre) * 100;
  const uyariVar = dususYuzdesi >= DUSUS_ESIGI_YUZDE;

  return {
    uyariVar,
    sonLitre: Number(sonKayit.litre.toFixed(1)),
    ortalamaLitre: Number(ortalamaLitre.toFixed(1)),
    dususYuzdesi: Number(dususYuzdesi.toFixed(1)),
    mesaj: uyariVar
      ? `%${dususYuzdesi.toFixed(1)} verim düşüşü (Son: ${sonKayit.litre.toFixed(1)} L / Ort: ${ortalamaLitre.toFixed(1)} L)`
      : '',
  };
}