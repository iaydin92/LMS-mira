export type PublicCurriculumLesson = {
  title: string;
  duration: string;
  preview?: boolean;
};

export type PublicCurriculumModule = {
  title: string;
  duration: string;
  lessons: PublicCurriculumLesson[];
};

export type PublicCourse = {
  slug: string;
  title: string;
  category: string;
  level: string;
  duration: string;
  rating: string;
  reviewCount: string;
  students: string;
  price: string;
  description: string;
  overview: string;
  image: string;
  instructorName: string;
  instructorRole: string;
  instructorBio: string;
  badge: string;
  outcomes: string[];
  includes: string[];
  requirements: string[];
  audience: string[];
  curriculum: PublicCurriculumModule[];
};

export const publicCourseCatalog: PublicCourse[] = [
  {
    slug: "revit-ile-bim-koordinasyonu",
    title: "Revit ile BIM Koordinasyonu",
    category: "BIM ve Revit",
    level: "Orta seviye",
    duration: "11.5 saat",
    rating: "4.8",
    reviewCount: "384 degerlendirme",
    students: "1.2k ogrenci",
    price: "1.950 TL",
    description:
      "Clash tespiti, model standartlari ve disiplinler arasi koordinasyon akisini proje bazli orneklerle ogren.",
    overview:
      "Bu program, Revit modelini sadece cizim araci gibi degil, disiplinler arasi koordinasyon ve teslim kalitesi araci olarak kullanan ekipler icin tasarlandi. Model standardi, clash toplantisi, naming disiplini ve teslim paketi kurgusunu tek akista toplar.",
    image:
      "https://images.pexels.com/photos/3183150/pexels-photo-3183150.jpeg?auto=compress&cs=tinysrgb&w=1200",
    instructorName: "Murat Gok",
    instructorRole: "BIM Koordinatoru",
    instructorBio:
      "10+ yil BIM koordinasyonu, disiplinler arasi model teslimi ve tasarim ofisi standardizasyonu tecrubesi.",
    badge: "En cok satan",
    outcomes: [
      "Model naming ve level-of-detail standartlarini ekipce uygularsin.",
      "Clash tespiti ve koordinasyon toplantisi rutini kurarsin.",
      "Teslim oncesi kalite kontrol listeleri ile model teslimi guclenir.",
      "BIM execution plan okumayi ve ekibe ceviriyi ogrenirsin.",
    ],
    includes: [
      "11.5 saat on-demand video",
      "23 ders",
      "Koordinasyon toplantisi checklist'i",
      "Teslim standardi dokuman paketi",
      "Kurs bitirme sertifikasi",
    ],
    requirements: [
      "Temel Revit arayuz bilgisi",
      "Mimari veya disiplin bazli modelleme deneyimi",
      "Laptop veya workstation uzerinde Revit erisimi",
    ],
    audience: [
      "BIM uzmanlari",
      "Mimari ve MEP modeler ekipleri",
      "Koordinasyon surecini standardize etmek isteyen ofis liderleri",
    ],
    curriculum: [
      {
        title: "Koordinasyon Mantigi ve BIM Standardi",
        duration: "2 saat 40 dk",
        lessons: [
          { title: "BIM koordinasyonu proje icinde nereye oturur?", duration: "18 dk", preview: true },
          { title: "Naming, sheet set ve klasor standardi", duration: "24 dk" },
          { title: "LOD, deliverable ve disiplin arayuzleri", duration: "32 dk" },
          { title: "Koordinasyon toplantisi ritmi", duration: "26 dk" },
        ],
      },
      {
        title: "Clash Detection ve Sorun Yonetimi",
        duration: "3 saat 10 dk",
        lessons: [
          { title: "Clash turleri ve onceliklendirme", duration: "22 dk" },
          { title: "Navisworks review mantigi", duration: "41 dk" },
          { title: "Issue listesi ve aksiyon sahipligi", duration: "28 dk" },
          { title: "Disiplinler arasi duzeltme akislari", duration: "35 dk" },
        ],
      },
      {
        title: "Teslim Paketi ve Kalite Kontrol",
        duration: "5 saat 40 dk",
        lessons: [
          { title: "Teslim oncesi kalite kontrol checklist'i", duration: "34 dk" },
          { title: "Sheet set ve view standardi", duration: "29 dk" },
          { title: "Client-facing teslim paketi olusturma", duration: "31 dk" },
          { title: "Gercek proje uzerinden final walkthrough", duration: "46 dk" },
        ],
      },
    ],
  },
  {
    slug: "santiye-planlama-haftalik-uretim-takibi",
    title: "Santiye Planlama ve Haftalik Uretim Takibi",
    category: "Saha ve Uygulama",
    level: "Temel-Orta",
    duration: "8.2 saat",
    rating: "4.7",
    reviewCount: "267 degerlendirme",
    students: "860 ogrenci",
    price: "1.490 TL",
    description:
      "Gunumluk saha takibi, kaynak dengeleme ve kritik yol mantigini saha senaryolariyla birlikte kur.",
    overview:
      "Saha yonetiminde en cok kayip, ritim kaybidir. Bu kurs, lookahead mantigi, haftalik uretim takibi, ekip dagitimi ve risk sinyallerini erken gorme becerisini saha tarafina uygun sekilde toplar.",
    image:
      "https://images.pexels.com/photos/1216589/pexels-photo-1216589.jpeg?auto=compress&cs=tinysrgb&w=1200",
    instructorName: "Seda Akin",
    instructorRole: "Santiye Planlama Uzmani",
    instructorBio:
      "Bina ve altyapi projelerinde saha planlama, kaynak koordinasyonu ve haftalik uretim raporlamasi liderligi yapti.",
    badge: "Yeni cohort",
    outcomes: [
      "Lookahead planini sahada uygulanabilir hale getirirsin.",
      "Gecikme sinyallerini haftalik rapora donusturursun.",
      "Alt yuklenici koordinasyonu icin toplantı formatı kurarsin.",
      "Saha ekipleri icin yalın raporlama ritmi tasarlarsin.",
    ],
    includes: [
      "8.2 saat video icerik",
      "17 ders",
      "Haftalik saha raporu template'i",
      "Toplanti notu ve lookahead dosyasi",
      "Mobil izleme uyumu",
    ],
    requirements: [
      "Temel saha operasyon bilgisi",
      "Planlama veya teknik ofis ile calisma deneyimi avantaj saglar",
    ],
    audience: [
      "Santiye sefleri",
      "Planning engineer adaylari",
      "Alt yuklenici koordinasyonunda rol alan saha ekipleri",
    ],
    curriculum: [
      {
        title: "Saha Ritim Kurgusu",
        duration: "2 saat 10 dk",
        lessons: [
          { title: "Haftalik plan nasil okunur?", duration: "16 dk", preview: true },
          { title: "Lookahead ile gunluk operasyon baglantisi", duration: "29 dk" },
          { title: "Saha toplantilarinda karar alma ritmi", duration: "18 dk" },
        ],
      },
      {
        title: "Kaynak ve Risk Yonetimi",
        duration: "2 saat 55 dk",
        lessons: [
          { title: "Ekip ve ekipman dengesi", duration: "24 dk" },
          { title: "Kritik yol ve gercek saha etkisi", duration: "37 dk" },
          { title: "Gecikme sinyallerini erken yakalama", duration: "33 dk" },
          { title: "Alt yuklenici koordinasyon matrisi", duration: "27 dk" },
        ],
      },
      {
        title: "Raporlama ve Iletisim",
        duration: "3 saat 05 dk",
        lessons: [
          { title: "Haftalik uretim raporu", duration: "31 dk" },
          { title: "Yonetim icin ozet dashboard mantigi", duration: "21 dk" },
          { title: "Aksiyon listesi ile takip", duration: "26 dk" },
        ],
      },
    ],
  },
  {
    slug: "metraj-kesif-ve-hak-edis",
    title: "Teknik Ofis Icin Metraj ve Kesif Hazirlama",
    category: "Teknik Ofis",
    level: "Baslangic",
    duration: "6.9 saat",
    rating: "4.9",
    reviewCount: "198 degerlendirme",
    students: "640 ogrenci",
    price: "1.250 TL",
    description:
      "Hak edis, metraj, mahal listesi ve teklif dosyasi olusturma surecini template'lerle ilerlet.",
    overview:
      "Teknik ofisin gunluk isi, sadece hesap yapmak degil; dokuman tutarliligi, revizyon kontrolu ve teklif-hak edis zincirini koparmadan yonetmektir. Kurs bu hattı adım adım netlestirir.",
    image:
      "https://images.pexels.com/photos/6474475/pexels-photo-6474475.jpeg?auto=compress&cs=tinysrgb&w=1200",
    instructorName: "Aylin Demir",
    instructorRole: "Teknik Ofis Lideri",
    instructorBio:
      "Konut ve ofis projelerinde metraj, hak edis ve teklif dokumanlari tarafinda teknik ofis liderligi yapti.",
    badge: "Pratik set",
    outcomes: [
      "Metraj ve mahal listesi kurgusunu standardize edersin.",
      "Hak edis mantigini teklif ve revizyon sureciyle baglarsin.",
      "Revizyon geldiginde dokuman takibini kaybetmezsin.",
      "Template tabanli teknik ofis dosya seti kurarsin.",
    ],
    includes: [
      "6.9 saat video",
      "15 ders",
      "Metraj excel template'i",
      "Hak edis ornek dosyasi",
      "Revizyon takip tablosu",
    ],
    requirements: [
      "Temel Excel bilgisi",
      "Metraj veya teklif surecine ilgi",
    ],
    audience: [
      "Teknik ofis uzmanlari",
      "Metraj ve kesif hazirlayan ekipler",
      "Yeni mezun insaat muhendisleri",
    ],
    curriculum: [
      {
        title: "Metraj Altyapisi",
        duration: "2 saat 05 dk",
        lessons: [
          { title: "Mahal listesi mantigi", duration: "17 dk", preview: true },
          { title: "Revizyon geldiğinde metraj ne olur?", duration: "21 dk" },
          { title: "Format ve naming disiplini", duration: "24 dk" },
        ],
      },
      {
        title: "Kesif ve Teklif Belgeleri",
        duration: "2 saat 15 dk",
        lessons: [
          { title: "Kalem agaci kurma", duration: "28 dk" },
          { title: "Birim fiyat ve teklif formatı", duration: "31 dk" },
          { title: "Riskli kalemleri ayirma", duration: "23 dk" },
        ],
      },
      {
        title: "Hak Edis ve Kontrol",
        duration: "2 saat 30 dk",
        lessons: [
          { title: "Hak edis mantigi ve belge seti", duration: "29 dk" },
          { title: "Kesif-hak edis kopmalarini onleme", duration: "26 dk" },
          { title: "Final case walkthrough", duration: "34 dk" },
        ],
      },
    ],
  },
  {
    slug: "yesil-bina-ve-surdurulebilir-tasarim",
    title: "Yesil Bina ve Surdurulebilir Tasarim Temelleri",
    category: "Surdurulebilirlik",
    level: "Temel",
    duration: "5.4 saat",
    rating: "4.6",
    reviewCount: "142 degerlendirme",
    students: "520 ogrenci",
    price: "990 TL",
    description:
      "LEED mantigi, enerji performansi ve malzeme secimi kararlarini ekip icinde standardize et.",
    overview:
      "Surdurulebilir tasarim ek bir mod degil, karar mekanizmasidir. Kurs; enerji performansi, malzeme secimi ve yesil bina kriterlerini karar akisi icine yerlestirir.",
    image:
      "https://images.pexels.com/photos/1108572/pexels-photo-1108572.jpeg?auto=compress&cs=tinysrgb&w=1200",
    instructorName: "Selin Kaya",
    instructorRole: "Surdurulebilir Tasarim Uzmani",
    instructorBio:
      "LEED odakli projelerde enerji verimliligi, malzeme secimi ve tasarim entegrasyonu uzerinde calisti.",
    badge: "Takim tavsiyesi",
    outcomes: [
      "Yesil bina kriterlerini proje kararina cevirirsin.",
      "Enerji ve malzeme seciminde temel karar mantigi kurarsin.",
      "Paydaslarla ortak dil olusturursun.",
    ],
    includes: [
      "5.4 saat video",
      "12 ders",
      "Kriter ozeti dokumani",
      "Malzeme degerlendirme checklist'i",
    ],
    requirements: ["Temel mimarlik veya muhendislik bilgisi"],
    audience: [
      "Mimari tasarim ekipleri",
      "Surdurulebilirlik ekibine gecmek isteyen profesyoneller",
      "Kurumsal tasarim koordinatörleri",
    ],
    curriculum: [
      {
        title: "Yesil Bina Mantigi",
        duration: "1 saat 45 dk",
        lessons: [
          { title: "Yesil bina nedir, ne degildir?", duration: "15 dk", preview: true },
          { title: "LEED mantigi ve proje ekibi", duration: "24 dk" },
          { title: "Enerji performansi temelleri", duration: "27 dk" },
        ],
      },
      {
        title: "Karar ve Uygulama",
        duration: "3 saat 35 dk",
        lessons: [
          { title: "Malzeme seciminde filtreleme", duration: "21 dk" },
          { title: "Maliyet ve etki dengesi", duration: "26 dk" },
          { title: "Kurumsal sunum ve raporlama", duration: "19 dk" },
        ],
      },
    ],
  },
  {
    slug: "primavera-p6-zamanlama-ve-gecikme-yonetimi",
    title: "Primavera P6 ile Zamanlama ve Gecikme Yonetimi",
    category: "Proje ve Planlama",
    level: "Orta seviye",
    duration: "9.1 saat",
    rating: "4.8",
    reviewCount: "211 degerlendirme",
    students: "710 ogrenci",
    price: "1.790 TL",
    description:
      "WBS, baseline, lookahead ve raporlama akisini EPC ve ana yuklenici perspektifiyle kur.",
    overview:
      "Primavera kullanan ekipler icin dosya acmaktan daha kritik sey, programın iletişim aracına dönüşmesidir. Bu kurs zamanlama dosyasını sahadaki kararlarla bağlar.",
    image:
      "https://images.pexels.com/photos/669619/pexels-photo-669619.jpeg?auto=compress&cs=tinysrgb&w=1200",
    instructorName: "Onur Tetik",
    instructorRole: "Planning Manager",
    instructorBio:
      "EPC, altyapi ve buyuk olcekli bina projelerinde baseline, progress ve delay analizi uzerinde calisti.",
    badge: "Kurumsal populer",
    outcomes: [
      "WBS ve aktiviteleri proje gercegine uygun kurgularsin.",
      "Baseline ve actual progress arasindaki farki yorumlarsin.",
      "Delay ve lookahead mantigini raporlarsin.",
    ],
    includes: [
      "9.1 saat video",
      "18 ders",
      "P6 setup checklist'i",
      "Raporlama sunum paketi",
    ],
    requirements: ["Temel zamanlama mantigina asinalik", "Primavera kurulu bir ortam avantaj saglar"],
    audience: [
      "Planning engineer'ler",
      "Proje yoneticileri",
      "Kurumsal planlama ekipleri",
    ],
    curriculum: [
      {
        title: "Program Kurgusu",
        duration: "3 saat 10 dk",
        lessons: [
          { title: "WBS mantigi", duration: "19 dk", preview: true },
          { title: "Aktivite seviyesi ve dogru granularity", duration: "27 dk" },
          { title: "Logic hatalari ve kritik yol", duration: "31 dk" },
        ],
      },
      {
        title: "Progress ve Delay",
        duration: "3 saat 05 dk",
        lessons: [
          { title: "Actual progress giris disiplini", duration: "24 dk" },
          { title: "Lookahead ve recovery plan", duration: "29 dk" },
          { title: "Delay sinyallerini okumak", duration: "36 dk" },
        ],
      },
      {
        title: "Raporlama",
        duration: "2 saat 55 dk",
        lessons: [
          { title: "Yonetim icin rapor paketi", duration: "22 dk" },
          { title: "Dashboard anlatim mantigi", duration: "20 dk" },
          { title: "Sunumda risk ve aksiyon dengesi", duration: "26 dk" },
        ],
      },
    ],
  },
  {
    slug: "detay-cizim-kalite-kontrol-ve-ofis-standardi",
    title: "Detay Cizim Kalite Kontrol ve Ofis Standardi",
    category: "Statik ve Teknik Tasarim",
    level: "Temel-Orta",
    duration: "4.8 saat",
    rating: "4.7",
    reviewCount: "124 degerlendirme",
    students: "430 ogrenci",
    price: "850 TL",
    description:
      "Revizyon, naming, sheet set ve teslim oncesi kalite kontrol listelerini ekip standardina donustur.",
    overview:
      "Detay cizim kalitesi, kisi bazli kontrolle degil sistemle artar. Kurs, ofis standardi, naming, revizyon ve teslim kontrol mekanigini sade ve uygulanabilir bir sekilde toplar.",
    image:
      "https://images.pexels.com/photos/7656741/pexels-photo-7656741.jpeg?auto=compress&cs=tinysrgb&w=1200",
    instructorName: "Bora Yildiz",
    instructorRole: "Tasarim Ofisi Yonetici",
    instructorBio:
      "Farkli ofis ekiplerinde cizim standardi, QA review ve teslim kalitesi tarafinda liderlik yapti.",
    badge: "Hizli uygulama",
    outcomes: [
      "Ofis cizim standardi icin ortak dil kurarsin.",
      "Revizyon ve teslim kontrol checklist'leri olusturursun.",
      "Naming ve sheet set disiplinini ekibe yayarsin.",
    ],
    includes: [
      "4.8 saat video",
      "10 ders",
      "QA review checklist'i",
      "Sheet naming standardi",
    ],
    requirements: ["Temel CAD/BIM cizim deneyimi"],
    audience: ["Mimari ofis ekipleri", "Junior cizim ekipleri", "QA sorumlulari"],
    curriculum: [
      {
        title: "Cizim Standardi",
        duration: "2 saat 00 dk",
        lessons: [
          { title: "Neden standard olmadan kalite olmaz?", duration: "13 dk", preview: true },
          { title: "Naming ve sayfa seti disiplini", duration: "22 dk" },
          { title: "Revizyon mantigi", duration: "26 dk" },
        ],
      },
      {
        title: "QA Review ve Teslim",
        duration: "2 saat 48 dk",
        lessons: [
          { title: "Kontrol checklist'i", duration: "19 dk" },
          { title: "Teslim oncesi review toplantisi", duration: "24 dk" },
          { title: "Case study: bozuk teslim dosyasini duzeltmek", duration: "31 dk" },
        ],
      },
    ],
  },
];

export function getPublicCourseBySlug(slug: string) {
  return publicCourseCatalog.find((course) => course.slug === slug) ?? null;
}

export function getPublicCourseStats(course: PublicCourse) {
  const lessonCount = course.curriculum.reduce((total, module) => total + module.lessons.length, 0);

  return {
    lessonCount,
    moduleCount: course.curriculum.length,
  };
}
