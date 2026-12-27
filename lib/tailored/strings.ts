import type { Lang } from './schema';

export interface UiStrings {
    /** Name of the page menu. */
    sections: string;
    projects: string;
    experience: string;
    skills: string;
    education: string;
    problem: string;
    whatIDid: string;
    /** Used instead of whatIDid for team projects. */
    myPart: string;
    otherProjects: string;
    fullPortfolio: string;
    status: string;
    liveUrl: string;
    siteUrl: string;
    demoUrl: string;
    downloadUrl: string;
    href: string;
    openGallery: string;
    previousImage: string;
    nextImage: string;
    closePreview: string;
    toggleTheme: string;
    /** Written in the language it switches to. */
    switchLanguage: string;
}

export const STRINGS: Record<Lang, UiStrings> = {
    en: {
        sections: 'Sections',
        projects: 'Projects',
        experience: 'Experience',
        skills: 'Skills',
        education: 'Education',
        problem: 'Problem',
        whatIDid: 'What I did',
        myPart: 'My part',
        otherProjects: 'Other projects',
        fullPortfolio: 'See the full portfolio',
        status: 'Status',
        liveUrl: 'Visit live site',
        siteUrl: 'Product page',
        demoUrl: 'Demo video & details',
        downloadUrl: 'Download',
        href: 'Source code',
        openGallery: 'Open gallery',
        previousImage: 'Previous image',
        nextImage: 'Next image',
        closePreview: 'Close preview',
        toggleTheme: 'Toggle theme',
        switchLanguage: 'Türkçe oku',
    },
    tr: {
        sections: 'Bölümler',
        projects: 'Projeler',
        experience: 'Deneyim',
        skills: 'Beceriler',
        education: 'Eğitim',
        problem: 'Problem',
        whatIDid: 'Ne yaptım',
        myPart: 'Benim payım',
        otherProjects: 'Diğer projeler',
        fullPortfolio: 'Tüm portfolyoyu gör',
        status: 'Durum',
        liveUrl: 'Siteyi aç',
        siteUrl: 'Ürün sayfası',
        demoUrl: 'Demo videosu ve detaylar',
        downloadUrl: 'İndir',
        href: 'Kaynak kod',
        openGallery: 'Galeriyi aç',
        previousImage: 'Önceki görsel',
        nextImage: 'Sonraki görsel',
        closePreview: 'Önizlemeyi kapat',
        toggleTheme: 'Temayı değiştir',
        switchLanguage: 'Read in English',
    },
};
