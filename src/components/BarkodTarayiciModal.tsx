import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BarcodeScanningResult,
  BarcodeType,
  CameraView,
} from 'expo-camera';
import { barkodOkumaDogrula, barkodTipiEtiketi } from '../services/ilacBarkodService';

interface Props {
  visible: boolean;
  onClose: () => void;
  onBarkodOkundu: (sonuc: { data: string; type: string }) => void;
}

type TaramaModu = 'tumu' | 'cizgili' | 'karekod';

const MOD_BARKOD_TIPLERI: Record<TaramaModu, BarcodeType[]> = {
  tumu: ['ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e', 'datamatrix', 'qr'],
  cizgili: ['ean13', 'ean8', 'code128', 'code39', 'upc_a', 'upc_e'],
  karekod: ['datamatrix', 'qr'],
};

const ZOOM_SEVIYELERI = [
  { etiket: '1x', deger: 0 },
  { etiket: '1.5x', deger: 0.06 },
  { etiket: '2x', deger: 0.14 },
];

export const BarkodTarayiciModal: React.FC<Props> = ({
  visible,
  onClose,
  onBarkodOkundu,
}) => {
  const [fenerAcik, setFenerAcik] = useState(false);
  const [zoomIndex, setZoomIndex] = useState(0);
  const [taramaModu, setTaramaModu] = useState<TaramaModu>('cizgili');
  const [okundu, setOkundu] = useState(false);
  const [dogrulamaMetni, setDogrulamaMetni] = useState<string | null>(null);
  const [modalAcildi, setModalAcildi] = useState(false);
  const [kameraHazir, setKameraHazir] = useState(false);
  const [kameraHatasi, setKameraHatasi] = useState<string | null>(null);
  const [oturumNo, setOturumNo] = useState(0);

  const tarandiRef = useRef(false);
  const sonOkunanRef = useRef<{ kod: string; zaman: number; sayac: number } | null>(null);
  const gecikmeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (visible) {
      tarandiRef.current = false;
      sonOkunanRef.current = null;
      setOkundu(false);
      setDogrulamaMetni(null);
      setFenerAcik(false);
      setZoomIndex(0);
      setKameraHazir(false);
      setKameraHatasi(null);
      setModalAcildi(false);
      setOturumNo((n) => n + 1);

      const timer = setTimeout(() => {
        setModalAcildi(true);
      }, Platform.OS === 'ios' ? 280 : 120);

      return () => {
        clearTimeout(timer);
        if (gecikmeTimerRef.current) {
          clearTimeout(gecikmeTimerRef.current);
          gecikmeTimerRef.current = null;
        }
      };
    }

    setModalAcildi(false);
    setKameraHazir(false);
    setDogrulamaMetni(null);
    sonOkunanRef.current = null;
    if (gecikmeTimerRef.current) {
      clearTimeout(gecikmeTimerRef.current);
      gecikmeTimerRef.current = null;
    }
    return undefined;
  }, [visible]);

  const handleModalShow = () => {
    setModalAcildi(true);
  };

  const handleTekrarDene = () => {
    tarandiRef.current = false;
    sonOkunanRef.current = null;
    setOkundu(false);
    setDogrulamaMetni(null);
    setFenerAcik(false);
    setKameraHazir(false);
    setKameraHatasi(null);
    setOturumNo((n) => n + 1);
  };

  const handleBarcodeScanned = (result: BarcodeScanningResult) => {
    if (tarandiRef.current) return;
    if (!result.data || !result.data.trim()) return;

    // GS1 kontrol hanesini (check digit) doğrula; bulanık/bozuk okumayı reddet
    const dogrulama = barkodOkumaDogrula(result.data, result.type);
    if (!dogrulama.gecerli) {
      setDogrulamaMetni('Netleştirin — okuma doğrulanamadı...');
      return;
    }

    const simdi = Date.now();
    const onceki = sonOkunanRef.current;

    // Yanlış tek-kare okumalarını engellemek için aynı barkodu 2 kez üst üste doğrula
    if (
      onceki &&
      onceki.kod === dogrulama.gosterimKodu &&
      simdi - onceki.zaman < 2000
    ) {
      onceki.sayac += 1;
      onceki.zaman = simdi;
    } else {
      sonOkunanRef.current = {
        kod: dogrulama.gosterimKodu,
        zaman: simdi,
        sayac: 1,
      };
      setDogrulamaMetni(
        `Doğrulanıyor: ${dogrulama.gosterimKodu} (${barkodTipiEtiketi(result.type)})`
      );
      return;
    }

    tarandiRef.current = true;
    setOkundu(true);
    setDogrulamaMetni(
      `Okundu: ${dogrulama.gosterimKodu} (${barkodTipiEtiketi(result.type)})`
    );

    gecikmeTimerRef.current = setTimeout(() => {
      onBarkodOkundu({
        data: dogrulama.temizKod,
        type: result.type,
      });
    }, 220);
  };

  const aktifZoom = ZOOM_SEVIYELERI[zoomIndex];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      presentationStyle="fullScreen"
      onShow={handleModalShow}
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        {visible && modalAcildi && !kameraHatasi && (
          <CameraView
            key={`barcode-cam-${oturumNo}`}
            style={StyleSheet.absoluteFill}
            facing="back"
            mode="picture"
            active={visible && modalAcildi}
            autofocus="off"
            zoom={aktifZoom.deger}
            enableTorch={kameraHazir && fenerAcik}
            barcodeScannerSettings={{
              barcodeTypes: MOD_BARKOD_TIPLERI[taramaModu],
            }}
            onCameraReady={() => setKameraHazir(true)}
            onBarcodeScanned={okundu ? undefined : handleBarcodeScanned}
            onMountError={(event) => {
              const detay = event?.message ? `\n(${event.message})` : '';
              const mesaj = `Kamera başlatılamadı. Cihaz ayarlarında kamera izninin açık olduğundan ve başka bir uygulamanın kamerayı kullanmadığından emin olun.${detay}`;
              setKameraHatasi(mesaj);
              Alert.alert('Kamera Hatası', mesaj);
            }}
          />
        )}

        <SafeAreaView style={styles.overlay} pointerEvents="box-none">
          <View style={styles.ustBar}>
            <Text style={styles.baslik}>Barkod Tarayıcı</Text>
            <View style={styles.ustButonlar}>
              <Pressable
                style={styles.ikonBtn}
                onPress={() =>
                  setZoomIndex((i) => (i + 1) % ZOOM_SEVIYELERI.length)
                }
                disabled={!kameraHazir}
              >
                <Text style={styles.ikonBtnText}>{aktifZoom.etiket}</Text>
              </Pressable>
              <Pressable
                style={[styles.ikonBtn, fenerAcik && styles.ikonBtnAktif]}
                onPress={() => setFenerAcik((prev) => !prev)}
                disabled={!kameraHazir}
              >
                <Text style={styles.ikonBtnText}>
                  {fenerAcik ? 'Flaş Kapat' : 'Flaş'}
                </Text>
              </Pressable>
              <Pressable style={styles.kapatBtn} onPress={onClose}>
                <Text style={styles.kapatBtnText}>Kapat</Text>
              </Pressable>
            </View>
          </View>

          <View style={styles.modSatiri}>
            {(
              [
                { id: 'cizgili', etiket: 'Çizgili Barkod' },
                { id: 'karekod', etiket: 'DataMatrix / QR' },
                { id: 'tumu', etiket: 'Tümü' },
              ] as Array<{ id: TaramaModu; etiket: string }>
            ).map((mod) => {
              const aktif = taramaModu === mod.id;
              return (
                <Pressable
                  key={mod.id}
                  style={[styles.modBtn, aktif && styles.modBtnAktif]}
                  onPress={() => {
                    sonOkunanRef.current = null;
                    setDogrulamaMetni(null);
                    setTaramaModu(mod.id);
                  }}
                >
                  <Text style={[styles.modBtnText, aktif && styles.modBtnTextAktif]}>
                    {mod.etiket}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.ortaAlan} pointerEvents="box-none">
            {kameraHatasi ? (
              <View style={styles.hataKutusu}>
                <Text style={styles.hataBaslik}>Kamera Hatası</Text>
                <Text style={styles.hataAciklama}>{kameraHatasi}</Text>
                <View style={styles.hataButonSatir}>
                  <Pressable style={styles.tekrarBtn} onPress={handleTekrarDene}>
                    <Text style={styles.kapatBtnText}>Tekrar Dene</Text>
                  </Pressable>
                  <Pressable style={styles.kapatBtn} onPress={onClose}>
                    <Text style={styles.kapatBtnText}>Panele Dön</Text>
                  </Pressable>
                </View>
              </View>
            ) : (
              <>
                <View
                  style={[
                    styles.taramaCercevesi,
                    taramaModu === 'karekod' && styles.kareCerceve,
                  ]}
                >
                  <View style={[styles.kose, styles.solUst]} />
                  <View style={[styles.kose, styles.sagUst]} />
                  <View style={[styles.kose, styles.solAlt]} />
                  <View style={[styles.kose, styles.sagAlt]} />
                  {kameraHazir ? (
                    <View style={[styles.taramaCizgisi, okundu && styles.okunduCizgi]} />
                  ) : (
                    <View style={styles.beklemeAlani}>
                      <ActivityIndicator size="large" color="#2dd4bf" />
                      <Text style={styles.beklemeMetin}>Kamera açılıyor...</Text>
                    </View>
                  )}
                </View>
                <Text style={[styles.ipucuMetni, okundu && styles.okunduIpucu]}>
                  {dogrulamaMetni ??
                    (taramaModu === 'cizgili'
                      ? 'Çizgili EAN-13 barkodu 15–20 cm uzaktan sabit tutun.'
                      : taramaModu === 'karekod'
                        ? 'DataMatrix / QR karekodu kare içine hizalayın (küçükse 1.5x/2x yapın).'
                        : 'Barkodu veya karekodu çerçeve içine hizalayın.')}
                </Text>
              </>
            )}
          </View>

          <View style={styles.altAlan}>
            <Text style={styles.destekMetni}>
              Çift okuma doğrulaması & GS1 kontrol hanesi aktif · EAN-13 / Code 128 / QR / DataMatrix
            </Text>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
};

const KOSE_UZUNLUK = 28;
const KOSE_KALINLIK = 4;

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#000000',
  },
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 2,
    justifyContent: 'space-between',
    backgroundColor: 'rgba(15, 23, 42, 0.2)',
  },
  ustBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
  },
  baslik: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700',
  },
  ustButonlar: {
    flexDirection: 'row',
    gap: 6,
  },
  ikonBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
  },
  ikonBtnAktif: {
    backgroundColor: '#d97706',
  },
  ikonBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  kapatBtn: {
    backgroundColor: '#dc2626',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  tekrarBtn: {
    backgroundColor: '#0284c7',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  kapatBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  modSatiri: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    justifyContent: 'center',
  },
  modBtn: {
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  modBtnAktif: {
    backgroundColor: '#0f766e',
    borderColor: '#2dd4bf',
  },
  modBtnText: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '700',
  },
  modBtnTextAktif: {
    color: '#ffffff',
  },
  ortaAlan: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    gap: 16,
  },
  taramaCercevesi: {
    width: 280,
    height: 165,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 12,
  },
  kareCerceve: {
    width: 220,
    height: 220,
  },
  beklemeAlani: {
    alignItems: 'center',
    gap: 8,
  },
  beklemeMetin: {
    color: '#e2e8f0',
    fontSize: 13,
    fontWeight: '600',
  },
  kose: {
    position: 'absolute',
    width: KOSE_UZUNLUK,
    height: KOSE_UZUNLUK,
    borderColor: '#2dd4bf',
  },
  solUst: {
    top: 0,
    left: 0,
    borderTopWidth: KOSE_KALINLIK,
    borderLeftWidth: KOSE_KALINLIK,
    borderTopLeftRadius: 10,
  },
  sagUst: {
    top: 0,
    right: 0,
    borderTopWidth: KOSE_KALINLIK,
    borderRightWidth: KOSE_KALINLIK,
    borderTopRightRadius: 10,
  },
  solAlt: {
    bottom: 0,
    left: 0,
    borderBottomWidth: KOSE_KALINLIK,
    borderLeftWidth: KOSE_KALINLIK,
    borderBottomLeftRadius: 10,
  },
  sagAlt: {
    bottom: 0,
    right: 0,
    borderBottomWidth: KOSE_KALINLIK,
    borderRightWidth: KOSE_KALINLIK,
    borderBottomRightRadius: 10,
  },
  taramaCizgisi: {
    width: '88%',
    height: 2,
    backgroundColor: '#2dd4bf',
    opacity: 0.9,
  },
  okunduCizgi: {
    backgroundColor: '#22c55e',
    height: 3,
  },
  ipucuMetni: {
    color: '#f8fafc',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    backgroundColor: 'rgba(15, 23, 42, 0.78)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  okunduIpucu: {
    backgroundColor: '#166534',
  },
  hataKutusu: {
    backgroundColor: '#1e293b',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: '#ef4444',
    alignItems: 'center',
    gap: 10,
    maxWidth: 320,
  },
  hataBaslik: {
    color: '#fca5a5',
    fontSize: 16,
    fontWeight: '700',
  },
  hataAciklama: {
    color: '#e2e8f0',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  hataButonSatir: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  altAlan: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: 'rgba(15, 23, 42, 0.82)',
    alignItems: 'center',
  },
  destekMetni: {
    color: '#cbd5e1',
    fontSize: 11,
    fontWeight: '600',
    textAlign: 'center',
  },
});
