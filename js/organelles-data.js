/**
 * TYT Biyoloji — Bitki ve Hayvan Hücresi Organelleri Veri Seti
 * MEB ve ÖSYM TYT Biyoloji müfredatına tam uyumlu konu anlatım verileri.
 */

export const ORGANELLES = [
  {
    id: 'hucre-zari',
    order: 1,
    name: 'Hücre Zarı',
    subtitle: 'Seçici Geçirgen Canlı Sınır',
    category: 'temel',
    categoryLabel: 'Temel Yapı',
    membraneBadge: 'Yapısal',
    cells: ['animal', 'plant'],
    presence: { animal: 'Var (En dışta)', plant: 'Var (Çeperin içinde)', prokaryote: 'Var' },
    color: '#2B7A78',
    summary:
      'Hücreyi dış ortamdan ayıran, madde alışverişini kontrol eden, canlı, esnek ve seçici geçirgen (yarı geçirgen) yapıdır.',
    structure: [
      'Akıcı-Mozaik Zar Modeli ile açıklanır.',
      'Çift katlı fosfolipit tabakası, zar proteinleri (kanal/taşıyıcı) ve karbonhidratlardan oluşur.',
      'Glikoprotein ve glikolipitler hücreye özgüllük (kimlik) kazandırır, hormonları ve diğer hücreleri tanır.',
      'Hayvan hücrelerinin zarında zarın akışkanlığını ve dayanıklılığını dengeleyen kolesterol bulunur (bitkide yoktur).'
    ],
    functions: [
      'Hücreye şekil verir ve bütünlüğünü korur.',
      'Seçici geçirgen özelliği ile madde giriş-çıkışını (difüzyon, aktif taşıma, endositoz/ekzositoz) düzenler.',
      'Reseptör görevi görerek dış uyaranları ve hormonları algılar.'
    ],
    tytTips: [
      'Hücre zarı CANLI ve SEÇİCİ GEÇİRGENDİR; hücre çeperi ise cansız ve tam geçirgendir.',
      'Zardan geçebilen küçük moleküller: Yağda çözünenler (A, D, E, K), nötr maddeler, O₂, CO₂, glikoz, amino asit, su.',
      'Glikoprotein ve glikolipit sentezi Golgi aygıtında tamamlanır.'
    ],
    equation: null,
    focus: {
      animal: { cx: 500, cy: 320, zoom: 1.0 },
      plant: { cx: 500, cy: 320, zoom: 1.0 }
    }
  },
  {
    id: 'hucre-ceperi',
    order: 2,
    name: 'Hücre Çeperi (Duvarı)',
    subtitle: 'Selüloz Yapılı Koruyucu Zırh',
    category: 'temel',
    categoryLabel: 'Temel Yapı',
    membraneBadge: 'Yapısal',
    cells: ['plant'],
    presence: { animal: 'Yok', plant: 'Var (Selüloz)', prokaryote: 'Var (Peptidoglikan)' },
    color: '#3A7D44',
    summary:
      'Bitki hücrelerinde hücre zarının dışında yer alan, selüloz polisakkaritinden oluşan cansız, sert ve tam geçirgen yapıdır.',
    structure: [
      'Bitkilerde temel maddesi selülozdur (mantarlarda kitin, bakterilerde peptidoglikan).',
      'Üzerinde madde geçişini sağlayan büyük geçitler (plazmodezma) bulunur.',
      'Cansızdır ve esnek değildir; hücre yaşlandıkça kalınlaşabilir.'
    ],
    functions: [
      'Bitki hücresine köşeli (geometrik) sabit şeklini ve mekanik dayanıklılığı verir.',
      'Hücrenin aşırı su alıp şişerek patlamasını (hemoliz olmasını) engeller; turgor basıncına dayanır.',
      'Tam geçirgen olduğu için su ve çözünmüş maddelerin zarla temas etmesine izin verir.'
    ],
    tytTips: [
      'ÖSYM FAVORİSİ: Bitki hücrelerinde hücre çeperi bulunduğu için endositoz (fagositoz/pinositoz) gerçekleşmez ve hücre hemoliz olmaz!',
      'Hücre çeperi TAM GEÇİRGEN ve CANSIZDIR; madde seçimini içteki hücre zarı yapar.'
    ],
    equation: null,
    focus: {
      plant: { cx: 500, cy: 320, zoom: 1.05 }
    }
  },
  {
    id: 'sitoplazma',
    order: 3,
    name: 'Sitoplazma ve Hücre İskeleti',
    subtitle: 'Metabolik Sıvı & İç Destek Ağı',
    category: 'temel',
    categoryLabel: 'Temel Yapı',
    membraneBadge: 'Yapısal',
    cells: ['animal', 'plant'],
    presence: { animal: 'Var', plant: 'Var', prokaryote: 'Sitoplazma var, iskelet yok' },
    color: '#5C9EAD',
    summary:
      'Hücre zarı ile çekirdek arasını dolduran yarı akışkan sıvı (sitozol) ve ökaryot hücrelere destek veren protein liflerinden oluşan hücre iskeletidir.',
    structure: [
      'Sitozolün %70-90\'ı sudur; ayrıca enzimler, ATP, amino asit, glikoz, mineral ve RNA çeşitlerini içerir.',
      'Hücre iskeleti üç protein iplikçikten oluşur: Mikrofilament (aktin), Ara filament ve Mikrotübül (tübülin).'
    ],
    functions: [
      'Glikoliz gibi pek çok yaşamsal metabolik tepkimeye ortam sağlar.',
      'Mikrofilamentler: Yalancı ayak oluşumu, kas kasılması, hayvan hücresinde sitokinez boğumlanması.',
      'Ara filamentler: Çekirdek ve organellerin hücre içindeki yerini sabitler.',
      'Mikrotübüller: Organel hareketi, sil/kamçı oluşumu, kromozomların ayrılması (iğ iplikleri) ve bitkide selüloz liflerinin düzenlenmesi.'
    ],
    tytTips: [
      'Hücre iskeleti elemanları SADECE ökaryot hücrelerde bulunur; prokaryotlarda (bakteri ve arkelerde) yoktur.',
      'Glikoliz tüm canlı hücrelerin sitoplazmasında ortak olarak gerçekleşir.'
    ],
    equation: null,
    focus: {
      animal: { cx: 390, cy: 430, zoom: 1.35 },
      plant: { cx: 340, cy: 455, zoom: 1.35 }
    }
  },
  {
    id: 'cekirdek',
    order: 4,
    name: 'Çekirdek (Nükleus)',
    subtitle: 'Kalıtım ve Yönetim Merkezi',
    category: 'cift-zarli',
    categoryLabel: 'Çift Zarlı Yapı',
    membraneBadge: 'Çift Zarlı',
    cells: ['animal', 'plant'],
    presence: { animal: 'Var (Merkezde)', plant: 'Var (Kenara itilmiş)', prokaryote: 'Yok' },
    color: '#4F5D95',
    summary:
      'Ökaryot hücrelerde kalıtsal bilgiyi (DNA) taşıyan, hücrenin büyüme, bölünme ve tüm metabolik olaylarını yöneten merkezdir.',
    structure: [
      'Çekirdek Zarı: Çift katlıdır, endoplazmik retikulumun devamıdır. Üzerindeki porlar hücre zarı porlarından büyüktür (mRNA, tRNA, ATP ve ribozom alt birimleri geçebilir; DNA geçemez!).',
      'Çekirdek Plazması (Nükleoplazma): Nükleotit, enzim, ATP ve protein içeren yoğun sıvıdır.',
      'Çekirdekçik (Nükleolus): Zarsızdır. rRNA sentezlenir ve proteinlerle birleşerek ribozom alt birimleri üretilir.',
      'Kromatin İplik: DNA + histon proteinlerinden oluşur. Hücre bölünürken kısalıp kalınlaşarak kromozomları oluşturur.'
    ],
    functions: [
      'DNA replikasyonu (eşlenmesi) ve RNA sentezi (transkripsiyon) burada gerçekleşir.',
      'Protein sentezine şifre vererek hücredeki tüm hayatsal faaliyetleri kontrol eder.',
      'Kalıtsal özelliklerin yeni hücrelere aktarılmasını sağlar.'
    ],
    tytTips: [
      'Çekirdek zarı porlarından DNA çıkamaz ama mRNA, tRNA, ATP ve ribozom alt birimleri geçebilir!',
      'Protein sentezinin çok yoğun olduğu hücrelerde çekirdekçik sayısı ve büyüklüğü fazladır.',
      'Olgun memeli alyuvarlarında çekirdek ve organeller bulunmaz (daha fazla O₂ taşımak için).'
    ],
    equation: 'DNA → (Transkripsiyon) → mRNA, tRNA, rRNA',
    focus: {
      animal: { cx: 470, cy: 300, zoom: 1.75 },
      plant: { cx: 315, cy: 235, zoom: 1.85 }
    }
  },
  {
    id: 'ribozom',
    order: 5,
    name: 'Ribozom',
    subtitle: 'Evrensel Protein Fabrikası',
    category: 'zarsiz',
    categoryLabel: 'Zarsız Organel',
    membraneBadge: 'Zarsız',
    cells: ['animal', 'plant'],
    presence: { animal: 'Var', plant: 'Var', prokaryote: 'Var (Tek organel!)' },
    color: '#D95D39',
    summary:
      'Virüsler hariç tüm canlı hücrelerde (prokaryot ve ökaryot) ortak olarak bulunan, protein sentezinden sorumlu zarsız organeldir.',
    structure: [
      'Zarsızdır; büyük ve küçük olmak üzere iki alt birimden oluşur.',
      'Yapısında rRNA (%60) ve protein (%40) bulunur (nükleoprotein yapı).',
      'İki alt birim sadece protein sentezi (translasyon) sırasında bir araya gelir.',
      'Ökaryotlarda sitoplazmada serbest, Granüllü ER ve çekirdek dış zarında bağlı, ayrıca mitokondri ve kloroplast içinde bulunur.'
    ],
    functions: [
      'mRNA\'daki şifreye göre amino asitler arasında peptit bağları kurarak polipeptit (protein) sentezler.',
      'Bir mRNA üzerine birden fazla ribozom dizilerek polizom (poliribozom) oluşturur; böylece aynı proteinden kısa sürede çok sayıda üretilir.'
    ],
    tytTips: [
      'DEHİDRASYON OLAYI: Ribozom faaliyeti arttıkça → Amino asit azalır, ATP azalır, Su artar, Turgor basıncı artar, Ozmotik basınç azalır, pH artar (asidik amino asitler tüketildiği için)!',
      'Prokaryot hücrelerde bulunan TEK organeldir (ancak ökaryot ribozomundan biraz daha küçüktür).'
    ],
    equation: 'n (Amino Asit) → Protein + (n - 1) H₂O   [ATP harcanır]',
    focus: {
      animal: { cx: 345, cy: 245, zoom: 1.95 },
      plant: { cx: 230, cy: 345, zoom: 1.95 }
    }
  },
  {
    id: 'sentrozom',
    order: 6,
    name: 'Sentrozom (Sentriyoller)',
    subtitle: 'Hücre Bölünmesi Koordinatörü',
    category: 'zarsiz',
    categoryLabel: 'Zarsız Organel',
    membraneBadge: 'Zarsız',
    cells: ['animal'],
    presence: { animal: 'Var', plant: 'Gelişmiş bitkide YOK', prokaryote: 'Yok' },
    color: '#E09F3E',
    summary:
      'Hayvan hücrelerinde (ve ilkel bitkilerde) bulunan, birbirine dik iki sentriyolden oluşan zarsız organeldir.',
    structure: [
      'Zarsızdır; her bir sentriyol 9 adet üçlü mikrotübül demetinden (9×3) oluşur.',
      'Hücre bölünmesi öncesinde (interfazda) kendini eşleyerek iki katına çıkar.'
    ],
    functions: [
      'Hücre bölünmesi sırasında kutuplara çekilerek kromozomları tutan iğ ipliklerini (mikrotübül) düzenler.',
      'Sil ve kamçı gibi hareket yapılarının oluşumunda görev alır.'
    ],
    tytTips: [
      'Gelişmiş bitki hücrelerinde, olgun memeli alyuvarlarında, sinir hücrelerinde (nöron) ve çizgili kas hücrelerinde sentrozom BULUNMAZ!',
      'Bitki hücrelerinde sentrozom olmadığı halde sitoplazmadaki özel proteinler (mikrotübül organize edici merkez) iğ ipliklerini oluşturur.'
    ],
    equation: null,
    focus: {
      animal: { cx: 590, cy: 195, zoom: 2.0 }
    }
  },
  {
    id: 'endoplazmik-retikulum',
    order: 7,
    name: 'Endoplazmik Retikulum (ER)',
    subtitle: 'Hücre İçi Madde Taşıma Ağı',
    category: 'tek-zarli',
    categoryLabel: 'Tek Zarlı Organel',
    membraneBadge: 'Tek Zarlı',
    cells: ['animal', 'plant'],
    presence: { animal: 'Var', plant: 'Var', prokaryote: 'Yok' },
    color: '#2E86AB',
    summary:
      'Hücre zarı ile çekirdek zarı arasında uzanan, hücre içi madde iletimini ve sentez olaylarını gerçekleştiren tek zarlı kanalcıklar sistemidir.',
    structure: [
      'Granüllü (Ribozomlu) ER: Dış yüzeyinde ribozomlar taşır, genellikle çekirdek zarına bitişiktir.',
      'Granülsüz (Düz) ER: Üzerinde ribozom bulundurmaz, daha çok tübüler (borucuk) yapıdadır.'
    ],
    functions: [
      'Granüllü ER: Ribozomlarda üretilen proteinleri katlar, işler ve keseciklerle Golgi\'ye taşır (salgı yapan hücrelerde boldur).',
      'Granülsüz ER: Fosfolipit, steroit (yağ) ve karbonhidrat (glikojen) sentezi yapar.',
      'Karaciğer hücrelerinde ilaç ve alkol gibi zehirli maddeleri etkisizleştirir (detoksifikasyon).',
      'Çizgili kas hücrelerinde kalsiyum (Ca²⁺) depolar.'
    ],
    tytTips: [
      'Asidik ve bazik tepkimelerin birbirini etkilemeden aynı hücrede gerçekleşmesini sağlayan odacıklar oluşturur.',
      'Hücre bölünürken ER eriyip kaybolur, bölünme bitince yeniden oluşur.'
    ],
    equation: null,
    focus: {
      animal: { cx: 375, cy: 295, zoom: 1.85 },
      plant: { cx: 245, cy: 290, zoom: 1.85 }
    }
  },
  {
    id: 'golgi',
    order: 8,
    name: 'Golgi Aygıtı (Cisimciği)',
    subtitle: 'Paketleme ve Salgılama Merkezi',
    category: 'tek-zarli',
    categoryLabel: 'Tek Zarlı Organel',
    membraneBadge: 'Tek Zarlı',
    cells: ['animal', 'plant'],
    presence: { animal: 'Var', plant: 'Var', prokaryote: 'Yok' },
    color: '#C87D28',
    summary:
      'Üst üste dizilmiş yassı keseciklerden oluşan, ER\'den gelen ürünleri son haline getirip paketleyen ve salgılayan tek zarlı organeldir.',
    structure: [
      'Tek zarlı yassılaşmış keselerden (sisterna) ve bunlardan kopan salgı keseciklerinden oluşur.',
      'Düz ER\'den oluşur; kendine özgü ribozomu yoktur (protein sentezlemez, sadece düzenler!).'
    ],
    functions: [
      'Protein ve lipitlere karbonhidrat ekleyerek glikoprotein, glikolipit ve lipoprotein üretir.',
      'Salgı maddelerini (hormon, mukus, ter, süt, sindirim enzimi) zarla paketleyip ekzositozla dışarı gönderir.',
      'Lizozom ve koful oluşumunda görev alır.',
      'Bitki hücrelerinde bölünme sırasında ara lamel (orta plak) oluşumunu sağlar.'
    ],
    tytTips: [
      'ÖSYM TUZAĞI: Golgi protein sentezlemez! Proteini ribozom üretir, ER taşır, Golgi işleyip paketler.',
      'Selüloz sentezi Golgi\'de değil, hücre zarındaki enzimler tarafından yapılır (Golgi ara lameldeki pektin vb. maddeleri paketler).',
      'Golgi faaliyeti artan hücrede dehidrasyon (glikoprotein vb.) arttığı için su açığa çıkar.'
    ],
    equation: 'Protein + Karbonhidrat → Glikoprotein + H₂O',
    focus: {
      animal: { cx: 615, cy: 365, zoom: 1.95 },
      plant: { cx: 350, cy: 485, zoom: 1.95 }
    }
  },
  {
    id: 'lizozom',
    order: 9,
    name: 'Lizozom',
    subtitle: 'Hücre İçi Sindirim Merkezi',
    category: 'tek-zarli',
    categoryLabel: 'Tek Zarlı Organel',
    membraneBadge: 'Tek Zarlı',
    cells: ['animal'],
    presence: { animal: 'Var', plant: 'Gelişmiş bitkide YOK', prokaryote: 'Yok' },
    color: '#B5446E',
    summary:
      'İçerisinde asidik ortamda çalışan sindirim (hidroliz) enzimleri taşıyan, hücre içi sindirimden sorumlu tek zarlı organeldir.',
    structure: [
      'Tek zarlı küresel keseciktir. İç yüzeyi kendi enzimlerinden zarar görmemek için özel bir zar tabakasıyla korunur.',
      'Oluşum sırası: Ribozom (enzim üretir) → Granüllü ER (taşır) → Golgi (paketler ve lizozom oluşturur).'
    ],
    functions: [
      'Fagositoz/pinositozla alınan büyük besinleri (besin kofulu ile birleşerek) monomerlerine sindirir.',
      'Yaşlanmış ve işlevini yitirmiş organelleri parçalar (Otofaji).',
      'Akyuvarlarda mikropları yok eder; embriyonik gelişimde parmak aralarının açılmasını sağlar.',
      'Lizozom zarı yırtılırsa enzimler sitoplazmaya dağılır ve hücre kendi kendini sindirir (Otoliz).'
    ],
    tytTips: [
      'ÇOK ÖNEMLİ: Lizozom sindirim enzimlerini KENDİSİ ÜRETMEZ, sadece depolar ve kullanır!',
      'Hidroliz tepkimelerinde ATP HARCANMAZ, SU TÜKETİLİR → Su azaldığı için ozmotik basınç artar, turgor basıncı azalır!',
      'Gelişmiş bitki hücrelerinde lizozom yoktur; yerine fitolizozom benzeri kofullar görev yapar.'
    ],
    equation: 'Polimer + H₂O → Monomerler   [ATP harcanmaz!]',
    focus: {
      animal: { cx: 555, cy: 465, zoom: 2.0 }
    }
  },
  {
    id: 'koful',
    order: 10,
    name: 'Koful (Vakuol)',
    subtitle: 'Depo, Sindirim ve Turgor Düzenleyici',
    category: 'tek-zarli',
    categoryLabel: 'Tek Zarlı Organel',
    membraneBadge: 'Tek Zarlı',
    cells: ['animal', 'plant'],
    presence: { animal: 'Küçük ve çok sayıda', plant: 'Büyük (Merkezi) ve az', prokaryote: 'Yok' },
    color: '#3B9AB2',
    summary:
      'Hücre zarı, çekirdek zarı, ER veya Golgi\'den oluşabilen; su, besin, atık ve renk maddesi depolayan tek zarlı keseciklerdir.',
    structure: [
      'Bitki hücrelerinde gençken küçük ve çok sayıda, yaşlandıkça birleşerek hücrenin büyük kısmını kaplayan MERKEZİ KOFUL\'a dönüşür.',
      'Hayvan hücrelerinde kofullar küçük ve çok sayıdadır.'
    ],
    functions: [
      'Depo Kofulu: Su, mineral, organik atık ve bitkilerde antosiyanin (çiçek/meyve rengi) depolar; bitkiye diklik (turgor) verir.',
      'Besin & Sindirim Kofulu: Endositozla alınan besinleri taşır ve lizozomla birleşip sindirir (hayvan/protista).',
      'Boşaltım Kofulu: Atıkları ekzositozla hücre dışına atar.',
      'Kontraktil (Kasılgan) Koful: Tatlı suda yaşayan tek hücrelilerde (amip, öglena, paramesyum) fazla suyu ATP harcayarak dışarı pompalar.'
    ],
    tytTips: [
      'Antosiyanin pigmenti plastitlerde değil, bitki KOFUL ÖZSUYUNDA bulunur; pH\'a göre kırmızı, mor veya mavi renk verir (ortanca çiçeği örneği).',
      'Kontraktil koful bitki ve hayvan hücrelerinde değil, tatlı su protistalarında bulunur ve çalışırken ATP harcar!'
    ],
    equation: null,
    focus: {
      animal: { cx: 345, cy: 455, zoom: 1.95 },
      plant: { cx: 560, cy: 315, zoom: 1.45 }
    }
  },
  {
    id: 'peroksizom',
    order: 11,
    name: 'Peroksizom (Mikrocisimcik)',
    subtitle: 'Zehirli H₂O₂ Parçalayıcı',
    category: 'tek-zarli',
    categoryLabel: 'Tek Zarlı Organel',
    membraneBadge: 'Tek Zarlı',
    cells: ['animal', 'plant'],
    presence: { animal: 'Var (Karaciğerde bol)', plant: 'Var', prokaryote: 'Yok' },
    color: '#7A68A6',
    summary:
      'Hem bitki hem hayvan hücrelerinde bulunan, zehirli maddeleri etkisiz hale getiren ve yağ asitlerini parçalayan tek zarlı organeldir.',
    structure: [
      'Tek zarla çevrili küçük, küresel organeldir.',
      'İçerisinde başta katalaz olmak üzere yaklaşık 50 çeşit oksitleyici enzim bulundurur.'
    ],
    functions: [
      'Zehirli hidrojen peroksiti (H₂O₂) katalaz enzimiyle zararsız su ve oksijene parçalar.',
      'Uzun zincirli yağ asitlerini mitokondrinin kullanabileceği küçük moleküllere dönüştürür (bu sırada O₂ tüketir!).'
    ],
    tytTips: [
      'ÖSYM DİKKAT: Ökaryot bir hücrede O₂ TÜKETEN iki organel vardır: Mitokondri ve Peroksizom!',
      'Ancak peroksizomda ATP sentezi (fosforilasyon) GERÇEKLEŞMEZ.'
    ],
    equation: '2 H₂O₂ —(Katalaz)→ 2 H₂O + O₂',
    focus: {
      animal: { cx: 655, cy: 265, zoom: 2.0 },
      plant: { cx: 745, cy: 425, zoom: 2.0 }
    }
  },
  {
    id: 'mitokondri',
    order: 12,
    name: 'Mitokondri',
    subtitle: 'Hücrenin ATP Enerji Santrali',
    category: 'cift-zarli',
    categoryLabel: 'Çift Zarlı Organel',
    membraneBadge: 'Çift Zarlı',
    cells: ['animal', 'plant'],
    presence: { animal: 'Var', plant: 'Var', prokaryote: 'Yok' },
    color: '#D1495B',
    summary:
      'Oksijenli solunum ile organik besinleri parçalayarak hücrenin temel enerji kaynağı olan ATP\'yi üreten çift zarlı organeldir.',
    structure: [
      'Dış zar düz, iç zar ise yüzeyi artırmak için kıvrımlıdır. Bu kıvrımlara KRİSTA denir (ETS elemanları bulunur).',
      'İçini dolduran sıvıya MATRİKS denir.',
      'Kendine ait halkasal DNA\'sı, RNA\'sı ve ribozomları vardır; çekirdek kontrolünde kendini eşleyip çoğalabilir.'
    ],
    functions: [
      'Oksijenli solunumla glikoz (pirüvat) ve yağ asitlerinden yüksek miktarda ATP sentezler (oksidatif fosforilasyon).',
      'Kas, sinir, karaciğer ve kalp gibi enerji ihtiyacı yüksek hücrelerde sayısı çok fazladır.'
    ],
    tytTips: [
      'Mitokondri faaliyeti artarsa: Glikoz/O₂ azalır, CO₂ artar (pH düşer!), Su artar (ozmotik basınç azalır, turgor artar), Isı artar!',
      'ÖSYM KLASİĞİ: Mitokondri hem bitki hem hayvan hücresinde vardır. Bitkiler gece-gündüz mitokondri ile solunum yapar.',
      'İnsanda mitokondri DNA\'sı sadece anneden (yumurta hücresinden) aktarılır.'
    ],
    equation: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O + ATP + Isı',
    focus: {
      animal: { cx: 300, cy: 360, zoom: 1.95 },
      plant: { cx: 295, cy: 405, zoom: 1.95 }
    }
  },
  {
    id: 'kloroplast',
    order: 13,
    name: 'Plastitler (Kloroplast)',
    subtitle: 'Fotosentez ve Pigment Organelleri',
    category: 'cift-zarli',
    categoryLabel: 'Çift Zarlı Organel',
    membraneBadge: 'Çift Zarlı',
    cells: ['plant'],
    presence: { animal: 'Yok', plant: 'Var (Kloro/Kromo/Löko)', prokaryote: 'Yok' },
    color: '#2D936C',
    summary:
      'Sadece bitki (ve alg) hücrelerinde bulunan, ışık enerjisiyle besin üreten (kloroplast), renk veren (kromoplast) ve depo yapan (lökoplast) çift zarlı organellerdir.',
    structure: [
      'Kloroplast: Çift zarlıdır (her iki zar da düzdür). İçindeki sıvıya STROMA, klorofil taşıyan yassı keseciklere TİLAKOİT, bunların üst üste dizilmiş haline GRANA (granum) denir.',
      'Kendine ait halkasal DNA, RNA ve ribozomu vardır; çekirdek kontrolünde çoğalabilir.',
      'Kromoplast: Sarı (ksantofil), turuncu (karoten) ve kırmızı (likopen) renk verir.',
      'Lökoplast: Renksizdir; kök, yumru ve tohumda nişasta, yağ ve protein depolar.'
    ],
    functions: [
      'Kloroplast: Güneş ışığını soğurarak CO₂ ve H₂O\'dan organik besin (glikoz) ve O₂ üretir (Fotosentez).',
      'Plastitler çevre şartlarına göre birbirine dönüşebilir (örn. yeşil domatesin kızarması: Kloroplast → Kromoplast; patatesin ışıkta yeşermesi: Lökoplast → Kloroplast).'
    ],
    tytTips: [
      'KRİTİK ÖSYM TUZAĞI: Kloroplastta fotofosforilasyonla üretilen ATP SADECE kloroplast içinde fotosentezde kullanılır; sitoplazmaya verilmez!',
      'Kloroplast faaliyeti artarsa: CO₂ ve H₂O azalır (pH yükselir!), Glikoz artar (ozmotik basınç artar, turgor azalır).',
      'Bitkinin ışık görmeyen kök hücrelerinde kloroplast bulunmaz, lökoplast bulunur.'
    ],
    equation: '6 CO₂ + 6 H₂O —(Işık, Klorofil)→ C₆H₁₂O₆ + 6 O₂',
    focus: {
      plant: { cx: 700, cy: 265, zoom: 1.9 }
    }
  }
];

/**
 * TYT Biyoloji — Bitki vs Hayvan Hücresi Karşılaştırma Tablosu
 */
export const COMPARISON_ROWS = [
  { feature: 'Hücre Şekli', animal: 'Genellikle yuvarlak / düzensiz', plant: 'Köşeli ve sabit (çeperden dolayı)', keyPoint: true },
  { feature: 'Hücre Çeperi (Duvarı)', animal: 'Yok', plant: 'Var (Selüloz yapılı, tam geçirgen)', keyPoint: true },
  { feature: 'Plastitler (Kloroplast, Kromo, Löko)', animal: 'Yok', plant: 'Var (Fotosentez, renk, depo)', keyPoint: true },
  { feature: 'Sentrozom (Sentriyol)', animal: 'Var', plant: 'Gelişmiş bitkilerde YOK', keyPoint: true },
  { feature: 'Lizozom', animal: 'Var', plant: 'Gelişmiş bitkilerde YOK', keyPoint: true },
  { feature: 'Koful', animal: 'Küçük ve çok sayıda', plant: 'Gençte küçük; yaşlıda büyük (Merkezi Koful)', keyPoint: true },
  { feature: 'Depo Polisakkarit', animal: 'Glikojen', plant: 'Nişasta', keyPoint: true },
  { feature: 'Hücre Zarında Kolesterol', animal: 'Var', plant: 'Yok', keyPoint: false },
  { feature: 'Sitokinez (Sitoplazma Bölünmesi)', animal: 'Boğumlanma ile (dıştan içe)', plant: 'Ara lamel oluşumu ile (içten dışa, Golgi)', keyPoint: true },
  { feature: 'Endositoz (Fagositoz / Pinositoz)', animal: 'Yapabilir', plant: 'Çeper nedeniyle yapamaz', keyPoint: true },
  { feature: 'Ortak Organeller', animal: 'Ribozom, ER, Golgi, Mitokondri, Koful, Peroksizom', plant: 'Ribozom, ER, Golgi, Mitokondri, Koful, Peroksizom', keyPoint: false }
];

/**
 * İnteraktif Biyolojik Süreç Simülasyonları
 */
export const SIMULATIONS = [
  {
    id: 'protein-pathway',
    title: 'Protein Sentezi & Salgı Yolu',
    badge: 'Ortak Süreç',
    cells: ['animal', 'plant'],
    steps: [
      { organelle: 'cekirdek', text: '1. Çekirdekte DNA\'dan mRNA şifresi sentezlenir ve porlardan sitoplazmaya geçer.' },
      { organelle: 'ribozom', text: '2. Granüllü ER üzerindeki ribozomlarda amino asitler peptit bağıyla birleşir (Protein sentezi).' },
      { organelle: 'endoplazmik-retikulum', text: '3. Üretilen protein Granüllü ER kanalcıklarında katlanır ve taşıma keseciğiyle Golgi\'ye gider.' },
      { organelle: 'golgi', text: '4. Golgi aygıtı proteini işler (örn. glikoprotein), son şeklini verip salgı keseciğiyle paketler.' },
      { organelle: 'hucre-zari', text: '5. Salgı keseciği hücre zarıyla kaynaşır ve salgı ekzositozla (ATP harcanarak) dışarı verilir.' }
    ]
  },
  {
    id: 'energy-cycle',
    title: 'Enerji Dönüşümü (ATP & Fotosentez)',
    badge: 'Metabolizma',
    cells: ['animal', 'plant'],
    steps: [
      { organelle: 'kloroplast', plantOnly: true, text: '1. Kloroplastta güneş ışığıyla CO₂ + H₂O\'dan glikoz ve O₂ üretilir (Fotosentez).' },
      { organelle: 'mitokondri', text: '2. Glikoz ve O₂ mitokondride parçalanır; krista ve matrikste yüksek miktarda ATP sentezlenir.' },
      { organelle: 'ribozom', text: '3. Üretilen ATP sitoplazmaya dağılarak protein sentezi, aktif taşıma ve bölünmede kullanılır.' }
    ]
  },
  {
    id: 'digestion',
    title: 'Hücre İçi Sindirim (Fagositoz)',
    badge: 'Hayvan Hücresi',
    cells: ['animal'],
    steps: [
      { organelle: 'hucre-zari', text: '1. Büyük katı besin maddesi yalancı ayaklarla sarılarak fagositozla hücre içine alınır.' },
      { organelle: 'koful', text: '2. Hücre zarından kopan parça ile Besin Kofulu oluşur.' },
      { organelle: 'lizozom', text: '3. Lizozom besin kofuluyla birleşir; hidroliz enzimleri ATP harcamadan besini monomerlere sindirir.' },
      { organelle: 'sitoplazma', text: '4. Sindirilen monomerler difüzyonla sitoplazmaya geçer, atıklar boşaltım kofuluyla dışarı atılır.' }
    ]
  }
];
