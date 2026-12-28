/** What a project solves and the work done in it, for application pages. Work is written in first person. */
type Localized<T = string> = Record<'tr' | 'en', T>;

export interface ProjectDetails {
    /** Team projects list only Arif's own part. */
    team: boolean;
    /** Position, period or result, shown under the name. */
    context?: Localized;
    /** Not shown on the page; the connector passes it to Claude for the intro. */
    problem: Localized;
    work: Localized<string[]>;
}

export const projectDetails: Record<string, ProjectDetails> = {
    'tsp-solver': {
        team: false,
        problem: {
            tr: "Gerçek yol ağlarında her nokta birbirine doğrudan bağlı değil, bu da kısa bir tur bulmayı zorlaştırıyor.",
            en: "In real road networks not every point is directly connected, which makes a short tour harder to find.",
        },
        work: {
            tr: ["Eksik yolları Floyd-Warshall ile tamamlayıp nearest neighbor ile tur kuran çözücüyü yazdım.", "Şehirleri çizip çözümü adım adım izlemeyi sağlayan React arayüzünü yaptım."],
            en: ["Wrote the solver that fills in missing roads with Floyd-Warshall and builds a tour with nearest neighbor.", "Built the React interface for drawing cities and following the solution step by step."],
        },
    },
    letmeclick: {
        team: true,
        context: { tr: "3 kişilik ekip · Kurucu ortak, backend · Eki 2025 – May 2026", en: "Team of 3 · Co-founder, backend · Oct 2025 – May 2026" },
        problem: {
            tr: "Clicker oyunlarında harcanan zamanın oyun dışında bir karşılığı yok.",
            en: "Time spent in clicker games earns nothing outside the game.",
        },
        work: {
            tr: ["XP, seviye, görev ve rozetleri yöneten Express API'sini geliştirdim.", "Docker ve MySQL ile üretim sunucusunu kurdum, sonra sistemi Railway'e taşıdım.", "Platformun Discord botunu yazdım."],
            en: ["Developed the Express API that manages XP, levels, missions and badges.", "Set up the production server with Docker and MySQL, then moved the system to Railway.", "Wrote the platform's Discord bot."],
        },
    },
    dengimi: {
        team: false,
        problem: {
            tr: "Bir oyuncu faresinin ele uyup uymayacağı yalnızca ölçülerine bakarak anlaşılmıyor.",
            en: "Measurements alone do not tell you whether a gaming mouse will fit your hand.",
        },
        work: {
            tr: ["Ürün fotoğrafından silüet çıkarıp milimetre ölçeğine oturtan araçları geliştirdim.", "Fareleri boyut, ağırlık ve şekle göre sıralayan benzerlik hesabını yazdım.", "200'den fazla farenin verisiyle siteyi Cloudflare üzerinde yayına aldım."],
            en: ["Developed the tools that trace an outline from a product photo and fit it to millimeter scale.", "Wrote the similarity ranking based on size, weight and shape.", "Launched the site on Cloudflare with data for more than 200 mice."],
        },
    },
    crema: {
        team: false,
        problem: {
            tr: "Kahve videolarındaki ölçüleri ve adımları, videoyu durdurup sarmadan takip etmek zor.",
            en: "It is hard to follow the amounts and steps in a coffee video without pausing and rewinding.",
        },
        work: {
            tr: ["Video linkinden tarif çıkaran backend'i kurdum, içe aktarmalar arka planda sırayla çalışıyor.", "Tarifleri kullanıcının evdeki malzemeleriyle eşleştiren sistemi geliştirdim.", "React Native uygulamasını Android'de kapalı betaya çıkardım."],
            en: ["Built the backend that extracts a recipe from a video link, with imports queued in the background.", "Developed the matching between recipes and the ingredients a user has at home.", "Brought the React Native app to closed beta on Android."],
        },
    },
    'inventory-system': {
        team: false,
        context: { tr: "Kas 2021 – May 2022", en: "Nov 2021 – May 2022" },
        problem: {
            tr: "Hangi cihazın kimde olduğunu ve garantisinin ne zaman biteceğini tek yerden görmek gerekiyordu.",
            en: "The client needed one place to see who has which device and when its warranty ends.",
        },
        work: {
            tr: ["Müşteriyle görüşüp gereksinimleri çıkardım, sistemi UML ile tasarladım.", "Masaüstü uygulamasını Java ve MySQL ile sıfırdan yazdım."],
            en: ["Interviewed the client for the requirements and designed the system in UML.", "Wrote the desktop application from scratch in Java and MySQL."],
        },
    },
    'midnight-guardian': {
        team: false,
        problem: {
            tr: "Gece geç saatte dikkat dağıtan uygulamaları bırakmak zor.",
            en: "Distracting apps are hard to put down late at night.",
        },
        work: {
            tr: ["Aktif pencereyi izleyip kurallara göre uyaran ya da kapatan Electron uygulamasını yazdım.", "Unit testleri ekledim, sürümleri GitHub Actions ile hazırlanır hale getirdim."],
            en: ["Wrote the Electron app that watches the active window and warns or closes it by rule.", "Added unit tests and release builds on GitHub Actions."],
        },
    },
    'base-genius': {
        team: true,
        context: { tr: "Proje lideri, backend", en: "Project lead, backend" },
        problem: {
            tr: "Cevaplar tarayıcıda kontrol edilirse ödül hileyle alınabilir.",
            en: "If answers are checked in the browser, the reward can be claimed by cheating.",
        },
        work: {
            tr: ["Cevapları sunucuda kontrol eden ve tam puana ödül imzası veren API'yi geliştirdim.", "Haftalık soru üretimini GitHub Actions ile otomatikleştirdim."],
            en: ["Developed the API that checks answers on the server and signs the reward for a perfect score.", "Automated the weekly question generation with GitHub Actions."],
        },
    },
    'mes-chatbot': {
        team: false,
        context: { tr: "Staj projesi", en: "Internship project" },
        problem: {
            tr: "Bildirimler belirli saatlerde doğru kişilere gitmeli, değişiklikler de hemen geçerli olmalı.",
            en: "Notifications must reach the right people at set times, and changes must apply at once.",
        },
        work: {
            tr: ["Firestore'daki bildirimleri zamanlayıp Telegram'dan gönderen botu yazdım.", "Veritabanındaki değişikliklerin bot yeniden başlamadan zamanlamaya yansımasını sağladım."],
            en: ["Wrote the bot that schedules notifications from Firestore and sends them on Telegram.", "Made database changes update the schedule without restarting the bot."],
        },
    },
    charityzone: {
        team: false,
        problem: {
            tr: "Yardım kuruluşu aramak için Discord sohbetinden çıkmak gerekiyor.",
            en: "Looking up a charity means leaving the Discord conversation.",
        },
        work: {
            tr: ["Yardım kuruluşlarını Discord içinden arayan botu yazdım.", "Hata bildirimi, bakım modu ve log kanalı ekledim."],
            en: ["Wrote the bot that searches charities from inside Discord.", "Added bug reports, a maintenance mode and a log channel."],
        },
    },
    'payload-system': {
        team: true,
        context: {
            tr: "GTU Kuzgun takımı · Kas 2024 – günümüz · TEKNOFEST 2026 Sabit Kanat İHA'da 4.lük",
            en: "GTU Kuzgun team · Nov 2024 – present · 4th place, TEKNOFEST 2026 Fixed-Wing UAV",
        },
        problem: {
            tr: "Sabit kanatlı İHA, durmadan uçarken yükü yerdeki hedefe isabet ettirmeli.",
            en: "A fixed-wing UAV has to hit a ground target with its payload without ever stopping.",
        },
        work: {
            tr: ["Hedefi kameradan gerçek zamanlı tespit eden OpenCV yazılımı üzerinde çalıştım.", "Raspberry Pi'de irtifa ve hıza göre bırakma noktasını hesaplayan mantığı geliştirdim."],
            en: ["Worked on the OpenCV software that detects the target from the camera in real time.", "Developed the logic on a Raspberry Pi that calculates the drop point from altitude and speed."],
        },
    },
    lanista: {
        team: true,
        context: { tr: "3 kişilik ekip · Backend · Avalanche Build Games 2026 · Şub – May 2026", en: "Team of 3 · Backend · Avalanche Build Games 2026 · Feb – May 2026" },
        problem: {
            tr: "Dövüşler hızlı oynanmalı, sonuçları ise sonradan değiştirilememeli.",
            en: "Fights have to run fast, yet nobody should be able to change the results afterwards.",
        },
        work: {
            tr: ["Eşleştirme ve dövüş olayları için BullMQ, Redis ve Supabase ile API ve worker akışları geliştirdim.", "API uçlarını ve oyun mantığını ekiple birlikte tasarladım.", "Backend'in sunucu kurulumunu yaptım."],
            en: ["Developed API and worker flows with BullMQ, Redis and Supabase for matchmaking and combat events.", "Designed the API endpoints and game logic with the team.", "Set up the servers for the backend."],
        },
    },
};
