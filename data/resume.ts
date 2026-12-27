/** Experience, skills and education shown on application pages. */
type Localized<T = string> = Record<'tr' | 'en', T>;

export interface ResumeEntry {
    title: Localized;
    place: Localized;
    period: Localized;
    points: Localized<string[]>;
    link?: { label: Localized; href: string };
}

export interface SkillGroup {
    name: Localized;
    items: Localized;
}

export const experience: ResumeEntry[] = [
    {
        title: { tr: "Yazılım Geliştirme Stajyeri", en: "Software Development Intern" },
        place: { tr: "Turkish Ground Services (TGS)", en: "Turkish Ground Services (TGS)" },
        period: { tr: "Ağu 2026", en: "Aug 2026" },
        points: {
            tr: ["C#, .NET ve SQL Server ile bir kahve işletmesi yönetim uygulaması (KahveYS) geliştirdim. Katmanlı mimari ve stored procedure'ler kullandım.", "Dört kademeli rol tabanlı yetkilendirme ve eski ile yeni değeri karşılaştıran işlem kaydı ekledim."],
            en: ["Developed a coffee business management app (KahveYS) with C#, .NET and SQL Server, using a layered architecture and stored procedures.", "Added role-based authorization with four levels and an audit log that compares old and new values."],
        },
    },
];

export const skillGroups: SkillGroup[] = [
    { name: { tr: "Backend", en: "Backend" }, items: { tr: "TypeScript, Node.js, Express, SQL, MySQL, Prisma, Redis, BullMQ", en: "TypeScript, Node.js, Express, SQL, MySQL, Prisma, Redis, BullMQ" } },
    { name: { tr: "Mobil ve web", en: "Mobile and web" }, items: { tr: "React Native, Expo, React", en: "React Native, Expo, React" } },
    { name: { tr: "Altyapı", en: "Infrastructure" }, items: { tr: "Docker, Linux, Git, DigitalOcean, Railway, Supabase", en: "Docker, Linux, Git, DigitalOcean, Railway, Supabase" } },
    { name: { tr: "Gömülü sistemler", en: "Embedded" }, items: { tr: "Raspberry Pi, Arduino, OpenCV, DroneKit", en: "Raspberry Pi, Arduino, OpenCV, DroneKit" } },
    { name: { tr: "Çalışma düzeyinde", en: "Working knowledge" }, items: { tr: "C#, .NET, Python, Java", en: "C#, .NET, Python, Java" } },
    { name: { tr: "Diller", en: "Languages" }, items: { tr: "Türkçe (ana dil), İngilizce (profesyonel düzey)", en: "Turkish (native), English (professional working proficiency)" } },
];

export const education: ResumeEntry[] = [
    {
        title: { tr: "Gebze Teknik Üniversitesi", en: "Gebze Technical University" },
        place: { tr: "Bilgisayar Mühendisliği, lisans", en: "BSc Computer Engineering" },
        period: { tr: "Eyl 2024 – Haz 2028 (beklenen)", en: "Sep 2024 – Jun 2028 (expected)" },
        points: { tr: ["Graf teorisi ve sezgisel yöntemlerle rota optimizasyonu üzerine makale yazdım."], en: ["Wrote a paper on route optimization with graph theory and heuristics."] },
        link: {
            label: { tr: "Makaleyi oku", en: "Read the paper" },
            href: "https://www.academia.edu/146201995/Optimization_of_Logistic_Routes_on_Non_Complete_Weighted_Graphs",
        },
    },
    {
        title: { tr: "Uluslararası Bakalorya (IB) Diploması", en: "International Baccalaureate (IB) Diploma" },
        place: { tr: "İstanbul · 38/45", en: "Istanbul · 38/45" },
        period: { tr: "2018 – 2023", en: "2018 – 2023" },
        points: { tr: ["\"GDPR Tool with Computer Vision\" projesiyle TÜBİTAK'ta 3.lük."], en: ["3rd place at TÜBİTAK with \"GDPR Tool with Computer Vision\"."] },
    },
];
