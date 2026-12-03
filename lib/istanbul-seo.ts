import type { CityKey } from "./dictionaries/types"

export type SeoDistrict = {
  slug: string
  city: CityKey
  nameAr: string
  nameEn: string
  introAr: string
  introEn: string
  highlightsAr: string[]
  highlightsEn: string[]
}

/** Districts with the strongest rental demand from students and young renters. */
export const seoDistricts: SeoDistrict[] = [
  {
    slug: "avcilar",
    city: "avcilar",
    nameAr: "أفجلار",
    nameEn: "Avcılar",
    introAr:
      "أفجلار من أكثر مناطق إسطنبول طلباً لسكن الطلاب والغرف المفروشة، بفضل قربها من جامعة إسطنبول ومراكز المواصلات والأسعار المناسبة.",
    introEn:
      "Avcılar is one of Istanbul's busiest student-rental districts, thanks to its proximity to Istanbul University, transport links and relatively affordable rents.",
    highlightsAr: ["قريبة من جامعة إسطنبول", "مواصلات جيدة إلى المركز", "خيارات غرف مفروشة", "أسعار مناسبة للطلاب"],
    highlightsEn: ["Close to Istanbul University", "Good transport to the centre", "Furnished room options", "Student-friendly prices"],
  },
  {
    slug: "esenyurt",
    city: "esenyurt",
    nameAr: "إسنيورت",
    nameEn: "Esenyurt",
    introAr:
      "إسنيورت وجهة شائعة للعائلات والطلاب الباحثين عن شقق للإيجار بأسعار أقل من وسط إسطنبول، مع وفرة في المجمعات السكنية والخدمات.",
    introEn:
      "Esenyurt is popular with families and students looking for lower rents than central Istanbul, with plenty of residential complexes and services.",
    highlightsAr: ["شقق عائلية واسعة", "أسعار إيجار أقل", "مجمعات حديثة", "خدمات ومحلات قريبة"],
    highlightsEn: ["Spacious family flats", "Lower rents", "Modern complexes", "Shops and services nearby"],
  },
  {
    slug: "basaksehir",
    city: "basaksehir",
    nameAr: "باشاكشهير",
    nameEn: "Başakşehir",
    introAr:
      "باشاكشهير منطقة حديثة ومنظمة، مناسبة للعائلات والموظفين، وتضم مجمعات سكنية قريبة من المترو والجامعات والمراكز التجارية.",
    introEn:
      "Başakşehir is a modern, well-planned district suited to families and professionals, with residential complexes close to the metro, universities and malls.",
    highlightsAr: ["أحياء حديثة ومنظمة", "قريبة من المترو", "مناسبة للعائلات", "مجمعات سكنية آمنة"],
    highlightsEn: ["Modern planned neighbourhoods", "Metro access", "Family friendly", "Secure residential complexes"],
  },
  {
    slug: "fatih",
    city: "fatih",
    nameAr: "الفاتح",
    nameEn: "Fatih",
    introAr:
      "الفاتح قلب إسطنبول التاريخي، قريبة من الجامعات والمراكز التجارية والمواصلات، وتناسب من يريد السكن في وسط المدينة.",
    introEn:
      "Fatih is the historic heart of Istanbul, close to universities, shopping and transport, and suits anyone who wants to live in the city centre.",
    highlightsAr: ["موقع مركزي", "قريبة من الجامعات", "مواصلات ممتازة", "أسواق وخدمات كثيرة"],
    highlightsEn: ["Central location", "Near universities", "Excellent transport", "Markets and services"],
  },
  {
    slug: "sisli",
    city: "sisli",
    nameAr: "شيشلي",
    nameEn: "Şişli",
    introAr:
      "شيشلي منطقة مركزية حيوية تضم مكاتب ومولات ومواصلات قوية، وتناسب الطلاب والموظفين الذين يفضلون السكن في وسط إسطنبول.",
    introEn:
      "Şişli is a lively central district with offices, malls and strong transport, ideal for students and professionals who prefer central Istanbul.",
    highlightsAr: ["قلب المدينة", "قريبة من المترو", "مطاعم ومولات", "خيارات استوديو"],
    highlightsEn: ["City-centre location", "Metro access", "Restaurants and malls", "Studio options"],
  },
  {
    slug: "kadikoy",
    city: "kadikoy",
    nameAr: "كاديكوي",
    nameEn: "Kadıköy",
    introAr:
      "كاديكوي في الجانب الآسيوي تجمع بين الحياة العصرية والأجواء الطلابية، مع مقاهي ومواصلات بحرية وبرية قريبة من الجامعات.",
    introEn:
      "Kadıköy on the Asian side combines modern city life with a student atmosphere, with cafés and ferry/metro links close to universities.",
    highlightsAr: ["الجانب الآسيوي", "أجواء طلابية", "مواصلات بحرية", "مقاهي وخدمات"],
    highlightsEn: ["Asian side", "Student atmosphere", "Ferry links", "Cafés and services"],
  },
  {
    slug: "umraniye",
    city: "umraniye",
    nameAr: "أمرانية",
    nameEn: "Ümraniye",
    introAr:
      "أمرانية منطقة سكنية كبيرة في الجانب الآسيوي، فيها خيارات إيجار متنوعة وقرب من المترو والجامعات والمراكز التجارية.",
    introEn:
      "Ümraniye is a large residential district on the Asian side with varied rental options and good access to the metro, universities and malls.",
    highlightsAr: ["خيارات إيجار متنوعة", "قريبة من المترو", "أسعار متوسطة", "مناسبة للعائلات"],
    highlightsEn: ["Varied rental options", "Metro access", "Mid-range prices", "Family friendly"],
  },
  {
    slug: "beylikduzu",
    city: "beylikduzu",
    nameAr: "بيليك دوزو",
    nameEn: "Beylikdüzü",
    introAr:
      "بيليك دوزو منطقة حديثة على الجانب الأوروبي، تشتهر بالمجمعات السكنية الهادئة والمساحات الخضراء وقربها من الجامعات.",
    introEn:
      "Beylikdüzü is a modern district on the European side, known for quiet residential complexes, green spaces and proximity to universities.",
    highlightsAr: ["مجمعات حديثة", "منطقة هادئة", "مساحات خضراء", "أسعار عائلية"],
    highlightsEn: ["Modern complexes", "Quiet area", "Green spaces", "Family prices"],
  },
  {
    slug: "bagcilar",
    city: "bagcilar",
    nameAr: "باغجلار",
    nameEn: "Bağcılar",
    introAr:
      "باغجلار منطقة مركزية في الجانب الأوروبي، قريبة من المترو والجامعات، وتوفر شققاً وغرفاً بأسعار متوسطة.",
    introEn:
      "Bağcılar is a central European-side district close to the metro and universities, offering flats and rooms at mid-range prices.",
    highlightsAr: ["قريبة من المترو", "أسعار متوسطة", "خدمات يومية", "خيارات غرف"],
    highlightsEn: ["Metro access", "Mid-range prices", "Daily services", "Room options"],
  },
  {
    slug: "kucukcekmece",
    city: "kucukcekmece",
    nameAr: "كوجوك شكمجة",
    nameEn: "Küçükçekmece",
    introAr:
      "كوجوك شكمجة تقع على الجانب الأوروبي قرب البحيرة، وتجمع بين الأسعار المعقولة والمواصلات الجيدة والخدمات اليومية.",
    introEn:
      "Küçükçekmece sits on the European side near the lake, combining reasonable prices with good transport and daily services.",
    highlightsAr: ["قرب البحيرة", "أسعار معقولة", "مواصلات جيدة", "مناسبة للطلاب"],
    highlightsEn: ["Near the lake", "Reasonable prices", "Good transport", "Student friendly"],
  },
]

export type SeoUniversity = {
  slug: string
  query: string
  nameAr: string
  nameEn: string
  areaAr: string
  areaEn: string
  introAr: string
  introEn: string
}

/** Universities where international students most often search for housing. */
export const seoUniversities: SeoUniversity[] = [
  {
    slug: "medipol",
    query: "medipol",
    nameAr: "جامعة ميدبول",
    nameEn: "Medipol University",
    areaAr: "كاواجيك / باشاكشهير",
    areaEn: "Kavacık / Başakşehir",
    introAr:
      "سكن طلابي قرب جامعة ميدبول: غرف وشقق مفروشة في كاواجيك وباشاكشهير، مع خيارات مواصلات إلى الحرم الجامعي.",
    introEn:
      "Student housing near Medipol University: rooms and furnished flats in Kavacık and Başakşehir, with transport options to campus.",
  },
  {
    slug: "istanbul",
    query: "istanbul",
    nameAr: "جامعة إسطنبول",
    nameEn: "Istanbul University",
    areaAr: "الفاتح / أفجلار",
    areaEn: "Fatih / Avcılar",
    introAr:
      "سكن طلابي قرب جامعة إسطنبول: خيارات في الفاتح وأفجلار تناسب الطلاب الباحثين عن غرف مفروشة وقرب المواصلات.",
    introEn:
      "Student housing near Istanbul University: options in Fatih and Avcılar for students looking for furnished rooms and good transport.",
  },
  {
    slug: "yildiz",
    query: "yildiz",
    nameAr: "جامعة يلدز التقنية",
    nameEn: "Yıldız Technical University",
    areaAr: "بيشكطاش / شيشلي",
    areaEn: "Beşiktaş / Şişli",
    introAr:
      "سكن طلابي قرب جامعة يلدز التقنية: غرف وشقق في بيشكطاش وشيشلي مع سهولة الوصول إلى الحرم الجامعي.",
    introEn:
      "Student housing near Yıldız Technical University: rooms and flats in Beşiktaş and Şişli with easy campus access.",
  },
  {
    slug: "bogazici",
    query: "bogazici",
    nameAr: "جامعة بوغازيتشي",
    nameEn: "Boğaziçi University",
    areaAr: "بيبي ك / بشكطاش",
    areaEn: "Bebek / Beşiktaş",
    introAr:
      "سكن طلابي قرب جامعة بوغازيتشي: خيارات هادئة في بشكطاش وبيبي ك، مع مواصلات إلى الحرم الجامعي.",
    introEn:
      "Student housing near Boğaziçi University: quiet options in Beşiktaş and Bebek, with transport to campus.",
  },
  {
    slug: "marmara",
    query: "marmara",
    nameAr: "جامعة مرمرة",
    nameEn: "Marmara University",
    areaAr: "قاضي كوي / إسنيورت",
    areaEn: "Kadıköy / Esenyurt",
    introAr:
      "سكن طلابي قرب جامعة مرمرة: غرف وشقق في قاضي كوي وإسنيورت حسب الحرم الجامعي.",
    introEn:
      "Student housing near Marmara University: rooms and flats in Kadıköy and Esenyurt depending on the campus.",
  },
  {
    slug: "itu",
    query: "itu",
    nameAr: "جامعة إسطنبول التقنية",
    nameEn: "Istanbul Technical University",
    areaAr: "مسلك / ساريير",
    areaEn: "Maslak / Sarıyer",
    introAr:
      "سكن طلابي قرب جامعة إسطنبول التقنية: خيارات في مسلك وساريير قريبة من الحرم الجامعي والمواصلات.",
    introEn:
      "Student housing near Istanbul Technical University: options in Maslak and Sarıyer close to campus and transport.",
  },
  {
    slug: "sabanci",
    query: "sabanci",
    nameAr: "جامعة سابانجي",
    nameEn: "Sabancı University",
    areaAr: "توزلا",
    areaEn: "Tuzla",
    introAr:
      "سكن طلابي قرب جامعة سابانجي في توزلا: غرف وشقق هادئة مع مواصلات إلى الحرم الجامعي.",
    introEn:
      "Student housing near Sabancı University in Tuzla: quiet rooms and flats with transport to campus.",
  },
  {
    slug: "yeditepe",
    query: "yeditepe",
    nameAr: "جامعة يدي تبه",
    nameEn: "Yeditepe University",
    areaAr: "أتاشهير",
    areaEn: "Ataşehir",
    introAr:
      "سكن طلابي قرب جامعة يدي تبه في أتاشهير: خيارات قريبة من الحرم الجامعي والمواصلات والخدمات.",
    introEn:
      "Student housing near Yeditepe University in Ataşehir: options close to campus, transport and services.",
  },
]

export function findDistrict(slug: string) {
  return seoDistricts.find((district) => district.slug === slug)
}

export function findUniversity(slug: string) {
  return seoUniversities.find((university) => university.slug === slug)
}
