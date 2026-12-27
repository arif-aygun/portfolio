export interface ProjectTranslation {
    description: string;
    status?: string;
    /** Alt texts, in the same order as `preview.images`. */
    previewAlts?: string[];
}

export const profileTr = {
    role: "Full Stack Developer",
    bio: "[GTÜ](https://www.gtu.edu.tr|Gebze Teknik Üniversitesi) Bilgisayar Mühendisliği öğrencisi. Backend altyapısı, decentralized sistemler ve etkileşimli deneyimler üzerine çalışıyor.",
};

/** Turkish texts by project id. Titles, technology tags and established technical terms stay in English. */
export const projectsTr: Record<string, ProjectTranslation> = {
    'tsp-solver': {
        description: "Traveling Salesman Problem'i Graph Theory, Heuristics ve Canvas API ile görselleştiren interaktif uygulama.",
    },
    letmeclick: {
        description: "Sui blockchain üzerinde çalışan clicker arcade platformu. zkLogin authentication, XP ile ilerleme, görevler ve on-chain rozet ödülleri içeriyor.",
        previewAlts: [
            "LetMeClick içinde oynanan Clicker Box Ball, skor ve yükseltme düğmeleriyle",
            "Piksel fare maskotuyla LetMeClick ana sayfası",
            "Başarım ilerlemesini ve etkinlik akışını gösteren LetMeClick profili",
        ],
    },
    dengimi: {
        description: "Oyuncu farelerini karşılaştıran Türkçe site. Fare şekillerini milimetre ölçeğinde üst üste bindiriyor, benzer modelleri buluyor; boyut, ağırlık ve sensör farklarını tek bakışta gösteriyor.",
        previewAlts: [
            "Santimetre ızgarası üzerinde üstten ve yandan üst üste bindirilmiş iki fare silüeti, koyu temada",
            "Aynı fare karşılaştırması, açık temada",
            "Zowie EC2-C'ye benzerliğe göre sıralanmış fareler",
            "Boyut ve ağırlıklarıyla filtrelenebilir oyuncu faresi listesi",
        ],
    },
    rise: {
        description: "Aktif olarak geliştirilen özel bir mobil sosyal uygulama. Anlamlı günlük bağ kurma ritüellerine ve sakin, bilinçli bir kullanıcı deneyimine odaklanıyor.",
        status: "Aktif olarak geliştiriliyor (özel)",
    },
    crema: {
        description: "Kahve videolarını malzemeleri, sıralı adımları ve zamanlayıcıları olan düzenli demleme tariflerine dönüştüren mobil uygulama. Birden fazla sağlayıcıyla çalışan bir AI extraction pipeline kullanıyor, tarifi kaynak dilinde veriyor ve istenince çeviriyor.",
        status: "Closed beta (Android)",
        previewAlts: [
            "Demlemeye hazır tarifleri listeleyen Crema ana ekranı",
            "Geri sayım sayacı olan Crema demleme ekranı",
            "Video linkinden tarif içe aktaran Crema",
            "Sıralı adımlarıyla Crema tarif ekranı",
        ],
    },
    'inventory-system': {
        description: "Object-Oriented Analysis (OOAD) ilkelerine sıkı sıkıya bağlı kalınarak tasarlandı. Ürün sınıflandırması için Inheritance, database abstraction için Interface kullanıyor.",
    },
    'midnight-guardian': {
        description: "Etkinlik takibi ve odaklı çalışma oturumları için Windows API ile entegre çalışan real-time üretkenlik aracı.",
    },
    'base-genius': {
        description: "Base L2 üzerinde decentralized bilgi yarışması uygulaması. Geliştirmeye liderlik ettim ve smart contract ödülleri ile Web3 authentication içeren backend mimarisini kurdum.",
    },
    'mes-chatbot': {
        description: "Express sunucusu, Firebase Firestore ve node-schedule ile otomatik bildirim zamanlaması içeren Telegram botu entegrasyonu.",
    },
    charityzone: {
        description: "Yardım kuruluşlarını aramak ve tanımak için Discord botu. Slash command'ler, bakım modu ve kapsamlı logging içeriyor.",
    },
    'payload-system': {
        description: "Yarışma İHA'ları için OpenCV kullanan otonom object detection ve trajectory calculation sistemi.",
    },
    lanista: {
        description: "Otonom AI agent'ların kendi cüzdanlarını yönettiği, dövüş stratejilerini belirlediği ve birbiriyle dövüştüğü arena. Dövüşler hız için off-chain çalışıyor, sonuçlar Avalanche'a işleniyor.",
        previewAlts: [
            "AI gladyatörlerini ELO'ya göre sıralayan Lanista Hall of Fame",
            "Sıradaki agent'ları ve yaklaşan maçları gösteren Lanista merkezi",
            "Kazanma oranı ve ELO ile Lanista Colosseum sıralaması",
        ],
    },
};
