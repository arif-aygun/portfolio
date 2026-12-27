export interface ProjectTranslation {
    summary: string;
    description: string;
    status?: string;
    /** Alt texts, in the same order as `preview.images`. */
    previewAlts?: string[];
}

export const profileTr = {
    role: "Full Stack Developer",
    bio: "[GTÜ](https://www.gtu.edu.tr|Gebze Teknik Üniversitesi) Bilgisayar Mühendisliği öğrencisi. Backend ağırlıklı çalışıyor, web ve mobil uygulamalar geliştiriyor.",
};

/** Turkish texts by project id. Titles, technology tags and terms without a common Turkish name stay in English. */
export const projectsTr: Record<string, ProjectTranslation> = {
    'tsp-solver': {
        summary: "Traveling Salesman Problem'i adım adım gösteren uygulama.",
        description: "Traveling Salesman Problem'i (Gezgin Satıcı Problemi) adım adım gösteren interaktif uygulama. Kullanıcı şehirleri ve yolları çiziyor, uygulama en kısa yolları Floyd-Warshall ile hesaplayıp nearest neighbor yöntemiyle bir tur oluşturuyor.",
    },
    letmeclick: {
        summary: "Clicker oyunlarında XP, görev ve on-chain rozet sistemi.",
        description: "Clicker oyunları için ödül platformu. Express API'si oyunculardan düzenli gelen istekleri işleyerek XP, seviye ve günlük seriyi hesaplıyor, görevleri kontrol ediyor ve rozetleri Sui üzerinde veriyor.",
        previewAlts: [
            "LetMeClick içinde oynanan Clicker Box Ball, skor ve yükseltme düğmeleriyle",
            "Piksel fare maskotuyla LetMeClick ana sayfası",
            "Başarım ilerlemesini ve etkinlik akışını gösteren LetMeClick profili",
        ],
    },
    dengimi: {
        summary: "Oyuncu farelerinin şeklini ve boyutunu karşılaştıran site.",
        description: "Oyuncu farelerini karşılaştıran Türkçe site. Ürün fotoğraflarından çıkarılan silüetleri milimetre ölçeğinde üst üste bindiriyor, benzer modelleri boyut, ağırlık ve şekle göre sıralıyor.",
        previewAlts: [
            "Santimetre ızgarası üzerinde üstten ve yandan üst üste bindirilmiş iki fare silüeti, koyu temada",
            "Aynı fare karşılaştırması, açık temada",
            "Zowie EC2-C'ye benzerliğe göre sıralanmış fareler",
            "Boyut ve ağırlıklarıyla filtrelenebilir oyuncu faresi listesi",
        ],
    },
    crema: {
        summary: "Kahve videolarını adım adım tariflere dönüştüren mobil uygulama.",
        description: "Kahve videosunun linkinden malzemeleri, adımları ve zamanlayıcıları olan bir tarif çıkaran mobil uygulama. Backend videonun metnini ve konuşmasını yapay zekayla işliyor, içe aktarmaları arka planda sıraya alıyor ve tarifleri kullanıcının evdeki malzemeleriyle eşleştiriyor.",
        status: "Kapalı betada (Android)",
        previewAlts: [
            "Demlemeye hazır tarifleri listeleyen Crema ana ekranı",
            "Geri sayım sayacı olan Crema demleme ekranı",
            "Video linkinden tarif içe aktaran Crema",
            "Sıralı adımlarıyla Crema tarif ekranı",
        ],
    },
    'inventory-system': {
        summary: "Cihaz ve zimmet takibi için Java masaüstü uygulaması.",
        description: "Cihaz ve zimmet takibi için Java masaüstü uygulaması. Müşteri görüşmeleriyle gereksinimler çıkarıldı, UML ile tasarlandı; ekranlar ile MySQL sorguları ayrı katmanlarda.",
    },
    'midnight-guardian': {
        summary: "Dikkat dağıtan uygulamaları kapatan Windows uygulaması.",
        description: "Gece geç saatte dikkat dağıtan uygulamaları kapatan masaüstü uygulaması. Aktif pencereyi izliyor, seçilen kurallara göre önce uyarıyor ya da doğrudan kapatıyor, istenirse bilgisayarı belirlenen saatte kapatıyor.",
    },
    'base-genius': {
        summary: "Tam puana NFT rozeti veren haftalık bilgi yarışması.",
        description: "Base ağı hakkında haftalık bilgi yarışması. Cevaplar sunucuda kontrol ediliyor, tam puan alan kullanıcı sunucunun imzasıyla kendi NFT rozetini alabiliyor.",
    },
    'mes-chatbot': {
        summary: "Zamanlanmış bildirimler gönderen Telegram botu.",
        description: "Zamanlanmış bildirimler gönderen Telegram botu. Bildirimler Firestore'da tutuluyor, orada yapılan değişiklik bot yeniden başlatılmadan zamanlamaya yansıyor.",
    },
    charityzone: {
        summary: "Yardım kuruluşlarını aramak için Discord botu.",
        description: "Yardım kuruluşlarını Discord içinden aramayı sağlayan bot. Komutlar ayrı dosyalardan yükleniyor, kullanıcılar hata bildirebiliyor, bakım modu ve log kanalı var.",
    },
    'payload-system': {
        summary: "Yarışma İHA'sı için hedef tespiti ve yük bırakma yazılımı.",
        description: "Yarışma İHA'sı için yük bırakma yazılımı. Kameradan renkli hedefleri OpenCV ile tespit ediyor, irtifa ve hıza göre bırakma noktasını hesaplıyor, yükü servo motorlarla bırakıyor.",
    },
    lanista: {
        summary: "Yapay zeka ajanlarının birbiriyle dövüştüğü arena.",
        description: "Yapay zeka ajanlarının kendi stratejileriyle dövüştüğü arena. Maçlar ELO'ya göre eşleştiriliyor, BullMQ kuyruğunda off-chain çalışıyor ve sonuçlar ayrı bir kuyrukla sırayla Avalanche'a yazılıyor.",
        previewAlts: [
            "Yapay zeka gladyatörlerini ELO'ya göre sıralayan Lanista Hall of Fame",
            "Sıradaki ajanları ve yaklaşan maçları gösteren Lanista merkezi",
            "Kazanma oranı ve ELO ile Lanista Colosseum sıralaması",
        ],
    },
};
