export interface IlacRehberBilgisi {
  yararlar: string;
  zararlarVeUyarilar: string;
  kontrendikasyonlar: string;
}

const ATC_REHBERI: Record<string, IlacRehberBilgisi> = {
  // Migren / Ağrı kesiciler / Sinir sistemi
  N02CC: {
    yararlar:
      'Akut migren ataklarının (baş ağrısı, ışığa/sese hassasiyet, bulantı) hızlı kontrolünde kullanılır. Beyindeki genişlemiş damarları daraltıp ağrı sinyallerini azaltmaya yardımcı olur.',
    zararlarVeUyarilar:
      'Baş dönmesi, uyku hali, halsizlik, bulantı, göğüste baskı/sıkışma hissi ve karıncalanma görülebilir. Kalp ritim bozukluğu veya koroner damar spazmı gibi ciddi riskler nedeniyle önerilen doz aşılmamalıdır.',
    kontrendikasyonlar:
      'Koroner arter hastalığı, kontrolsüz yüksek tansiyon, geçirilmiş kalp krizi/inme ve ciddi karaciğer yetmezliğinde kullanılmamalıdır.',
  },
  N02BE: {
    yararlar:
      'Hafif ve orta şiddetteki ağrıların (baş, kas, eklem, diş ağrısı) giderilmesinde ve ateşin düşürülmesinde kullanılır.',
    zararlarVeUyarilar:
      'Yüksek dozda veya uzun süreli kullanımda ciddi karaciğer hasarına (zehirlenmeye) yol açabilir. Başka parasetamol içeren ilaçlarla birlikte alınmamalıdır.',
    kontrendikasyonlar:
      'Ağır karaciğer veya böbrek yetmezliği olanlarda ve etken maddeye alerjisi bulunanlarda kullanılmamalıdır.',
  },
  N02BA: {
    yararlar:
      'Ağrı kesici, ateş düşürücü ve iltihap giderici etki gösterir; düşük dozlarda kan pıhtılaşmasını önlemek için kullanılır.',
    zararlarVeUyarilar:
      'Mide tahrişi, ülser, kanama eğilimi ve kulak çınlaması yapabilir. Aç karnına veya kan sulandırıcılarla kontrolsüz kullanımı risklidir.',
    kontrendikasyonlar:
      'Mide ülseri, kanama bozukluğu ve salisilat alerjisinde kullanılmamalıdır.',
  },
  N02A: {
    yararlar:
      'Şiddetli akut veya kronik ağrıların kontrolünde merkezi sinir sistemi üzerinden güçlü ağrı kesici etki sağlar.',
    zararlarVeUyarilar:
      'Uyku hali, sersemlik, kabızlık, bulantı, solunum baskılanması ve uzun süreli kullanımda bağımlılık riski taşır.',
    kontrendikasyonlar:
      'Ağır solunum yetmezliği ve kontrolsüz merkezi sinir sistemi baskılanmasında kullanılmamalıdır.',
  },
  N03: {
    yararlar:
      'Epilepsi (sara) nöbetlerinin önlenmesinde ve bazı sinir kaynaklı (nöropatik) ağrıların kontrolünde kullanılır.',
    zararlarVeUyarilar:
      'Uyku hali, baş dönmesi, denge kaybı, mide bulantısı ve nadir de olsa cilt döküntüleri görülebilir. İlaç aniden kesilmemelidir.',
    kontrendikasyonlar:
      'Etken maddeye aşırı duyarlılıkta ve ağır karaciğer/böbrek hastalıklarında hekim kontrolü şarttır.',
  },
  N05: {
    yararlar:
      'Anksiyete, uyku bozukluğu, ajitasyon veya psikotik belirtilerin yatıştırılması ve kontrolünde kullanılır.',
    zararlarVeUyarilar:
      'Sersemlik, refleks yavaşlaması, tansiyon düşmesi, ağız kuruluğu ve bazı gruplarda alışkanlık/bağımlılık riski oluşturabilir.',
    kontrendikasyonlar:
      'Ağır solunum baskılanması ve kontrolsüz alkol/yatıştırıcı kullanımında tehlikelidir.',
  },
  N06: {
    yararlar:
      'Depresyon, kaygı bozuklukları veya dikkat/bilişsel fonksiyon bozukluklarının tedavisinde sinir ileticilerini düzenlemeye yardımcı olur.',
    zararlarVeUyarilar:
      'Baş ağrısı, uykusuzluk veya uyku hali, iştah değişimi, mide bulantısı ve terleme görülebilir. Hekim onayı olmadan aniden bırakılmamalıdır.',
    kontrendikasyonlar:
      'MAO inhibitörleri gibi etkileşen ilaçlarla birlikte kullanılmamalıdır.',
  },

  // Kas-İskelet / NSAID
  M01A: {
    yararlar:
      'Ağrı, ateş, şişlik ve eklem/kas iltihabını (inflamasyon) azaltarak hareket kabiliyetini ve konforu artırmaya yardımcı olur.',
    zararlarVeUyarilar:
      'Mide-bağırsak tahrişi, ülser, kanama, böbrek yüklenmesi ve sıvı tutulumu riski taşır. Tok karnına ve kısa süreli kullanılması önerilir.',
    kontrendikasyonlar:
      'Aktif mide ülseri, ağır böbrek/karaciğer/kalp yetmezliği ve susuz kalmış (dehidre) durumlarda kullanılmamalıdır.',
  },
  M03: {
    yararlar:
      'Kas spazmlarının ve krampların gevşetilmesiyle ağrının azaltılmasına yardımcı olur.',
    zararlarVeUyarilar:
      'Uyku hali, baş dönmesi, halsizlik ve ağız kuruluğu görülebilir; dikkat gerektiren işlerde risk oluşturabilir.',
    kontrendikasyonlar:
      'Ağır kas zayıflığı hastalıklarında (ör. myastenia gravis) kullanılmamalıdır.',
  },

  // Antibiyotikler / Antienfektifler
  J01C: {
    yararlar:
      'Penisilin grubu antibiyotiktir; solunum yolu, idrar yolu, deri ve yumuşak doku gibi bakteriyel enfeksiyonların tedavisinde etkilidir.',
    zararlarVeUyarilar:
      'İshal, mide bulantısı ve döküntü görülebilir. En önemli risk penisilin alerjisidir (kurdeşen, nefes darlığı, anafilaksi). Gereksiz kullanım antibiyotik direnci geliştirir.',
    kontrendikasyonlar:
      'Penisilin veya beta-laktam alerjisi olanlarda kesinlikle kullanılmamalıdır.',
  },
  J01D: {
    yararlar:
      'Sefalosporin grubu antibiyotiktir; bakteriyel solunum, idrar, deri ve cerrahi sonrası enfeksiyonların tedavisinde kullanılır.',
    zararlarVeUyarilar:
      'Sindirim sistemi bozukluğu (ishal, bulantı), cilt döküntüsü ve alerjik reaksiyon riski vardır.',
    kontrendikasyonlar:
      'Sefalosporin veya ağır penisilin alerjisi öyküsünde kullanılmamalıdır.',
  },
  J01A: {
    yararlar:
      'Tetrasiklin grubu geniş spektrumlu antibiyotiktir; çeşitli bakteriyel enfeksiyonların tedavisinde kullanılır.',
    zararlarVeUyarilar:
      'Mide tahrişi, ışığa hassasiyet ve uzun/yanlış kullanımda bağırsak florası bozulması görülebilir. Diş ve kemik gelişimini etkileyebilir.',
    kontrendikasyonlar:
      'Tetrasiklin alerjisi, ağır karaciğer/böbrek yetmezliği ve genç/gelişim dönemindeki bireylerde dikkatle değerlendirilmelidir.',
  },
  J01F: {
    yararlar:
      'Makrolid grubu antibiyotiktir; özellikle solunum yolu enfeksiyonları ve mikoplazma kaynaklı bakteriyel enfeksiyonlarda kullanılır.',
    zararlarVeUyarilar:
      'Bulantı, karın ağrısı, ishal ve nadir olarak kalp ritim etkileri (QT uzaması) görülebilir.',
    kontrendikasyonlar:
      'Makrolid alerjisi ve ciddi karaciğer yetmezliğinde dikkatli olunmalıdır.',
  },
  J01M: {
    yararlar:
      'Florokinolon grubu antibiyotiktir; komplike idrar, solunum ve bağırsak enfeksiyonlarında bakterilerin çoğalmasını durdurur.',
    zararlarVeUyarilar:
      'Bulantı, baş dönmesi, güneşe hassasiyet ve nadir de olsa tendon iltihabı/yırtılması riski oluşturabilir.',
    kontrendikasyonlar:
      'Tendon hasarı öyküsü olanlarda ve genç gelişim dönemindeki canlılarda hekim kararı olmadan kullanılmamalıdır.',
  },
  J01: {
    yararlar:
      'Bakteriyel enfeksiyonların tedavisi veya önlenmesinde bakterileri öldürerek ya da çoğalmasını durdurarak etki gösterir.',
    zararlarVeUyarilar:
      'İshal, bulantı, alerjik döküntü ve yararlı flora kaybı görülebilir. Virüs kaynaklı hastalıklarda işe yaramaz; yanlış doz antibiyotik direncine yol açar.',
    kontrendikasyonlar:
      'İlgili antibiyotik grubuna alerjisi olanlarda kullanılmamalıdır.',
  },
  J05: {
    yararlar:
      'Virüslerin çoğalmasını baskılayarak viral enfeksiyonların şiddetini ve süresini azaltmaya yardımcı olur.',
    zararlarVeUyarilar:
      'Baş ağrısı, bulantı, yorgunluk ve bazı ilaçlarda karaciğer/böbrek değerlerinde yükselme görülebilir.',
    kontrendikasyonlar:
      'Etken madde duyarlılığı ve ciddi böbrek/karaciğer yetmezliğinde doz ayarlaması gerekir.',
  },
  J07: {
    yararlar:
      'Bağışıklık sistemini uyararak bulaşıcı hastalıklara karşı koruyucu antikor oluşumunu sağlar.',
    zararlarVeUyarilar:
      'Uygulama yerinde kızarıklık/şişlik, hafif ateş ve geçici halsizlik görülebilir. Nadir olarak alerjik reaksiyon oluşabilir.',
    kontrendikasyonlar:
      'Yüksek ateşli akut hastalık dönemlerinde ve önceki doza ağır alerji geliştiyse ertelenmelidir.',
  },

  // Sindirim / Metabolizma
  A02B: {
    yararlar:
      'Mide asidi salgısını azaltarak reflü, gastrit, mide ülseri ve ilaçlara bağlı mide tahrişinin korunması/tedavisinde kullanılır.',
    zararlarVeUyarilar:
      'Baş ağrısı, karın şişkinliği, kabızlık veya ishal görülebilir. Uzun süreli kullanımda B12/magnezyum emilimini azaltabilir.',
    kontrendikasyonlar:
      'Etken maddeye aşırı duyarlılıkta kullanılmamalıdır.',
  },
  A07: {
    yararlar:
      'İshal, bağırsak enfeksiyonu veya sindirim bozukluklarında sıvı kaybını ve bağırsak hareketlerini kontrol altına almaya yardımcı olur.',
    zararlarVeUyarilar:
      'Kabızlık, karın krampları ve ağız kuruluğu yapabilir. Yüksek ateşli veya kanlı ishalde altta yatan enfeksiyon mutlaka araştırılmalıdır.',
    kontrendikasyonlar:
      'Bağırsak tıkanıklığı şüphesi ve ağır bakteriyel kolitte kontrolsüz kullanılmamalıdır.',
  },
  A10: {
    yararlar:
      'Kan şekerini (glikoz) düzenleyerek diyabet ve şeker metabolizması bozukluklarının kontrolünü sağlar.',
    zararlarVeUyarilar:
      'Aşırı doz veya düzensiz beslenmede kan şekeri düşüklüğü (hipoglisemi: terleme, titreme, baygınlık) ve sindirim şikayetleri oluşabilir.',
    kontrendikasyonlar:
      'Ciddi hipoglisemi, ağır böbrek/karaciğer yetmezliğinde hekim takibi zorunludur.',
  },
  A11: {
    yararlar:
      'Vitamin eksikliklerini giderir, bağışıklık sistemini, büyümeyi, sinir ve doku sağlığını destekler.',
    zararlarVeUyarilar:
      'Yağda çözünen vitaminlerin (A, D, E, K) aşırı dozda uzun süre alınması vücutta birikerek toksik etki yapabilir.',
    kontrendikasyonlar:
      'Önerilen günlük doz aşılmamalı, benzer takviyelerle birlikte kullanırken toplam doz kontrol edilmelidir.',
  },
  A12: {
    yararlar:
      'Kalsiyum, magnezyum, demir veya çinko gibi eksik mineralleri tamamlayarak kemik, kas ve metabolizma dengesini destekler.',
    zararlarVeUyarilar:
      'Yüksek dozda mide-bağırsak rahatsızlığı, kabızlık veya mineral dengesizliği görülebilir.',
    kontrendikasyonlar:
      'Kanda ilgili mineralin yüksek olduğu (hiperkalsemi vb.) durumlarda ve ağır böbrek yetmezliğinde dikkatli olunmalıdır.',
  },

  // Kan / Kalp-Damar / Solunum
  B01: {
    yararlar:
      'Kan pıhtılaşmasını azaltarak damar tıkanıklığı, pıhtı oluşumu ve emboli riskini düşürmeye yardımcı olur.',
    zararlarVeUyarilar:
      'En önemli risk kanama eğiliminin artmasıdır (burun/diş eti kanaması, morarma, iç kanama). Diğer ilaçlarla etkileşim riski yüksektir.',
    kontrendikasyonlar:
      'Aktif kanama, kanama bozukluğu ve ağır karaciğer yetmezliğinde kullanılmamalıdır.',
  },
  C01: {
    yararlar:
      'Kalp kasılma gücünü, ritmini veya damar dolaşımını düzenleyerek kalp performansını destekler.',
    zararlarVeUyarilar:
      'Tansiyon düşüklüğü, baş dönmesi, kalp hızında değişim ve ritim bozukluğu riski taşır.',
    kontrendikasyonlar:
      'Düzenli tansiyon ve nabız takibi olmadan doz değişikliği yapılmamalıdır.',
  },
  C09: {
    yararlar:
      'Damarları gevşeterek yüksek tansiyonu düşürür, kalp yetmezliğinde kalp üzerindeki yükü azaltır ve böbrekleri korumaya yardımcı olur.',
    zararlarVeUyarilar:
      'Baş dönmesi, kuru öksürük, potasyum yüksekliği ve tansiyon düşmesi görülebilir.',
    kontrendikasyonlar:
      'Gebelik döneminde ve önceki anjiyoödem öyküsünde kullanılmamalıdır.',
  },
  C10: {
    yararlar:
      'Kandaki kötü kolesterol (LDL) ve trigliserid düzeylerini düşürerek damar sertliği riskini azaltmaya yardımcı olur.',
    zararlarVeUyarilar:
      'Kas ağrısı/zayıflığı ve karaciğer enzimlerinde yükselme yapabilir.',
    kontrendikasyonlar:
      'Aktif karaciğer hastalığında kullanılmamalıdır.',
  },
  R03: {
    yararlar:
      'Solunum yollarını (bronşları) genişleterek astım, bronşit ve nefes darlığında solunumu rahatlatır.',
    zararlarVeUyarilar:
      'Çarpıntı, titreme, ağız kuruluğu ve baş ağrısı görülebilir.',
    kontrendikasyonlar:
      'Ciddi kalp ritim bozukluklarında dikkatli kullanılmalıdır.',
  },
  R05: {
    yararlar:
      'Öksürüğün hafiflemesine veya balgamın yumuşayıp solunum yollarından atılmasına yardımcı olur.',
    zararlarVeUyarilar:
      'Uyku hali, mide rahatsızlığı ve ağız kuruluğu yapabilir.',
    kontrendikasyonlar:
      'Kuru ve balgamlı öksürüğe uygun ürün seçilmelidir; nefes darlığı varsa hekime başvurulmalıdır.',
  },
  R06: {
    yararlar:
      'Alerji belirtilerini (kaşıntı, kızarıklık, burun akıntısı, hapşırma, ürtiker) hafifletir.',
    zararlarVeUyarilar:
      'Bazı türleri uyku hali, sersemlik, ağız kuruluğu ve refleks yavaşlamasına neden olabilir.',
    kontrendikasyonlar:
      'Dar açılı glokom veya ağır prostat büyümesi gibi durumlarda dikkatli olunmalıdır.',
  },

  // Dermatoloji / Hormon / Antiparaziter / Duyu
  D01: {
    yararlar:
      'Deri, tırnak veya mukoza kaynaklı mantar enfeksiyonlarını (kaşıntı, kızarıklık, pullanma) tedavi etmeye yardımcı olur.',
    zararlarVeUyarilar:
      'Uygulama bölgesinde hafif yanma, kızarıklık, kuruluk veya kaşıntı görülebilir. Göz ve açık yaralara temasından kaçınılmalıdır.',
    kontrendikasyonlar:
      'İçeriğe alerji varsa kullanılmamalıdır; uzun süren lezyonlarda hekim değerlendirmesi gerekir.',
  },
  D06: {
    yararlar:
      'Deri üzerindeki bakteriyel veya viral yüzey enfeksiyonlarının tedavisinde lokal etki sağlar.',
    zararlarVeUyarilar:
      'Lokal tahriş, kızarıklık ve alerjik kontakt dermatit görülebilir.',
    kontrendikasyonlar:
      'Geniş açık yaralarda ve göz çevresinde hekim önerisi olmadan uygulanmamalıdır.',
  },
  D07: {
    yararlar:
      'Kortizon içerikli cilt ürünüdür; egzama, alerjik döküntü, kaşıntı ve iltihabı hızla azaltır.',
    zararlarVeUyarilar:
      'Uzun süreli ve geniş alana uygulamada cilt incelmesi, çatlak, renk değişimi ve enfeksiyon yayılması riski vardır.',
    kontrendikasyonlar:
      'Tedavi edilmemiş mantar, bakteri veya virüs kaynaklı cilt enfeksiyonlarında kullanılmamalıdır.',
  },
  H02: {
    yararlar:
      'Güçlü iltihap giderici ve bağışıklık baskılayıcıdır; alerjik reaksiyonlar, ödem, astım atakları ve iltihaplı hastalıklarda kullanılır.',
    zararlarVeUyarilar:
      'Enfeksiyonlara yatkınlık, kan şekeri yükselmesi, mide ülseri, ödem ve uzun süreli kullanımda hormon dengesi bozulması yapabilir.',
    kontrendikasyonlar:
      'Kontrolsüz sistemik mantar/bakteri enfeksiyonları ve aktif mide ülserinde risklidir.',
  },
  P02: {
    yararlar:
      'İç parazitlerin (mide-bağırsak kurtları, şerit, kıl kurdu, kelebek) temizlenmesinde etkilidir.',
    zararlarVeUyarilar:
      'Bulantı, karın ağrısı, ishal ve bazı etken maddelerde gebeliğin erken döneminde risk (embriyotoksik etki) oluşturabilir.',
    kontrendikasyonlar:
      'Gebelik döneminde ve canlı ağırlığa göre aşırı dozda kesinlikle kullanılmamalıdır.',
  },
  P01: {
    yararlar:
      'Protozoa (tek hücreli parazit) kaynaklı enfeksiyonların tedavisinde kullanılır.',
    zararlarVeUyarilar:
      'Sindirim bozuklukları, metalik tat ve baş dönmesi görülebilir.',
    kontrendikasyonlar:
      'Ağır karaciğer/sinir sistemi hastalıklarında hekim kontrolü gereklidir.',
  },
  P03: {
    yararlar:
      'Dış parazitlere (bit, pire, uyuz, kene) karşı lokal veya sistemik koruma/tedavi sağlar.',
    zararlarVeUyarilar:
      'Deri tahrişi ve yanlış/aşırı kullanımda zehirlenme riski taşır. Çevre ve su canlıları için toksik olabilir.',
    kontrendikasyonlar:
      'Yara/hasarlı deriye ve etiket dışı türlere uygulanmamalıdır.',
  },
  S01: {
    yararlar:
      'Göz enfeksiyonları, alerjisi, kuruluğu veya göz tansiyonu gibi durumlarda lokal tedavi sağlar.',
    zararlarVeUyarilar:
      'Geçici batma, yanma, bulanık görme ve damla ucunun kirlenmesiyle enfeksiyon riski oluşabilir.',
    kontrendikasyonlar:
      'Steril ucu cilde veya göze değdirmeyin; açıldıktan sonra belirtilen sürede tüketin.',
  },
};

const KATEGORI_REHBERI: Record<string, IlacRehberBilgisi> = {
  'Sinir Sistemi': {
    yararlar:
      'Ağrı, ateş, migren, nöbet veya sinir sistemi kaynaklı şikayetlerin kontrolünde kullanılan bir ilaç grubudur.',
    zararlarVeUyarilar:
      'Baş dönmesi, uyku hali, halsizlik, bulantı veya sersemlik görülebilir. Doz aşımından ve aniden bırakmaktan kaçınılmalıdır.',
    kontrendikasyonlar:
      'Ağır karaciğer/böbrek yetmezliği ve etkileşen ilaçlarla birlikte kullanımda hekim onayı gereklidir.',
  },
  'Enfeksiyona Karşı Kullanılan (Antienfektif) İlaçlar': {
    yararlar:
      'Bakteri, mantar, virüs veya parazit kaynaklı enfeksiyonların tedavisi ve kontrolünde kullanılır.',
    zararlarVeUyarilar:
      'Sindirim sistemi bozukluğu (ishal, bulantı), alerjik reaksiyon ve yanlış kullanımda direnç gelişimi riski vardır.',
    kontrendikasyonlar:
      'Etken madde alerjisi varsa kullanılmamalı; tedavi süresi hekim önerisiyle tamamlanmalıdır.',
  },
  'Sindirim Sistemi ve Metabolizma': {
    yararlar:
      'Mide-bağırsak sistemi düzenlenmesi, vitamin/mineral eksikliklerinin giderilmesi veya metabolik denge desteği için kullanılır.',
    zararlarVeUyarilar:
      'Bulantı, şişkinlik, kabızlık/ishal veya aşırı dozda metabolik dengesizlik görülebilir.',
    kontrendikasyonlar:
      'Ağır böbrek/karaciğer yetmezliğinde doz kontrolü yapılmalıdır.',
  },
  'Kas İskelet Sistemi': {
    yararlar:
      'Kas, eklem ve iskelet kaynaklı ağrı, şişlik, iltihap veya spazmların azaltılmasına yardımcı olur.',
    zararlarVeUyarilar:
      'Mide tahrişi, böbrek yüklenmesi, baş dönmesi veya uyku hali gibi yan etkiler görülebilir.',
    kontrendikasyonlar:
      'Mide ülseri ve ağır böbrek/kalp yetmezliğinde dikkatle kullanılmalıdır.',
  },
  'Kan ve Kan Yapıcı Organlar': {
    yararlar:
      'Kan pıhtılaşmasını düzenleme, kansızlık (anemi) tedavisi veya sıvı/elektrolit desteği amacıyla kullanılır.',
    zararlarVeUyarilar:
      'Kanama eğilimi, morarma, mide rahatsızlığı veya elektrolit dengesizliği riski oluşturabilir.',
    kontrendikasyonlar:
      'Aktif kanama ve ciddi kan değerleri bozukluğunda hekim takibi şarttır.',
  },
  'Kalp Damar Sistemi': {
    yararlar:
      'Kan basıncını (tansiyonu), kalp ritmini, dolaşımı veya kolesterol düzeylerini düzenlemeye yardımcı olur.',
    zararlarVeUyarilar:
      'Baş dönmesi, tansiyon düşmesi, halsizlik, ödem veya ritim değişikliği görülebilir.',
    kontrendikasyonlar:
      'Hekim kontrolü olmadan doz değiştirilmemeli veya aniden bırakılmamalıdır.',
  },
  'Solunum Sistemi': {
    yararlar:
      'Solunum yollarını rahatlatma, öksürük/balgam kontrolü veya alerjik solunum şikayetlerinin azaltılmasında kullanılır.',
    zararlarVeUyarilar:
      'Ağız kuruluğu, uyku hali, çarpıntı veya hafif baş ağrısı görülebilir.',
    kontrendikasyonlar:
      'Şiddetli nefes darlığı varsa acil hekim değerlendirmesi gereklidir.',
  },
  'Dermatolojik İlaçlar': {
    yararlar:
      'Cilt, yara, mantar, alerji veya enfeksiyon kaynaklı yüzeysel deri problemlerinin tedavisinde kullanılır.',
    zararlarVeUyarilar:
      'Uygulama bölgesinde kızarıklık, yanma, kaşıntı veya tahriş oluşabilir. Göz ve ağızla temas ettirilmemelidir.',
    kontrendikasyonlar:
      'İçeriğe alerji ve derin/geniş açık yaralarda hekim önerisi gereklidir.',
  },
  'Ürogenital Sistem ve Cinsiyet Hormonları': {
    yararlar:
      'İdrar yolu, üreme sistemi veya hormonal dengeye yönelik tedavilerde kullanılır.',
    zararlarVeUyarilar:
      'Hormonal etkiler, mide bulantısı, baş ağrısı ve sıvı tutulumu görülebilir.',
    kontrendikasyonlar:
      'Gebelik, emzirme/laktasyon ve hormon duyarlı durumlarda hekim değerlendirmesi zorunludur.',
  },
  'Endokrin Sistem': {
    yararlar:
      'Tiroid, böbrek üstü bezi ve benzeri hormon dengelerinin düzenlenmesinde veya iltihap kontrolünde kullanılır.',
    zararlarVeUyarilar:
      'Hormon dozunun fazlalığı veya eksikliği çarpıntı, kilo değişimi, ödem veya kan şekeri dalgalanması yapabilir.',
    kontrendikasyonlar:
      'Düzenli hekim takibi ve kan/klinik kontrolü olmadan kullanılmamalıdır.',
  },
  'Duyu Organları': {
    yararlar:
      'Göz veya kulak enfeksiyonu, iltihabı, alerjisi veya kuruluğunun lokal tedavisinde kullanılır.',
    zararlarVeUyarilar:
      'Geçici batma, yanma, bulanık görme veya lokal tahriş görülebilir.',
    kontrendikasyonlar:
      'Hijyenik/steril kullanım esastır; şişe açıldıktan sonra süresi geçince kullanılmamalıdır.',
  },
  'Antineoplastik ve İmmünomodülatör Ajanlar': {
    yararlar:
      'Bağışıklık sistemini düzenlemek veya hücre büyümesini kontrol altına almak için uzman takibinde kullanılan yüksek riskli ilaç grubudur.',
    zararlarVeUyarilar:
      'Enfeksiyonlara yatkınlık, kan değerlerinde düşme, yorgunluk ve organ toksisitesi gibi ciddi yan etki riskleri taşır.',
    kontrendikasyonlar:
      'Yalnızca uzman hekim gözetiminde kullanılmalıdır.',
  },
};

export function atcVeKategoriBilgisiGetir(
  atcKodu?: string,
  kategori1?: string
): IlacRehberBilgisi {
  const temizAtc = (atcKodu ?? '').trim().toUpperCase();
  if (temizAtc) {
    for (const uzunluk of [5, 4, 3]) {
      if (temizAtc.length >= uzunluk) {
        const prefix = temizAtc.slice(0, uzunluk);
        if (ATC_REHBERI[prefix]) {
          return ATC_REHBERI[prefix];
        }
      }
    }
  }

  const temizKat = (kategori1 ?? '').trim();
  if (temizKat && KATEGORI_REHBERI[temizKat]) {
    return KATEGORI_REHBERI[temizKat];
  }

  return {
    yararlar:
      'TİTCK veritabanında kayıtlı ilaçtır. Kesin kullanım alanı ve doz bilgisi için ürün prospektüsünü inceleyin.',
    zararlarVeUyarilar:
      'Her ilaçta olduğu gibi alerjik reaksiyon, mide-bağırsak rahatsızlığı veya doz aşımı riski bulunabilir. Hayvanlarda kullanmadan önce mutlaka veteriner hekime danışın.',
    kontrendikasyonlar:
      'İçeriğe alerji şüphesinde ve veteriner hekim onayı olmadan kullanılmamalıdır.',
  };
}
