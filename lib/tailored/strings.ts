import type { Lang } from './schema';

export interface UiStrings {
    /** Name of the page menu. */
    sections: string;
    projects: string;
    experience: string;
    skills: string;
    education: string;
    otherProjects: string;
    personalSite: string;
    status: string;
    liveUrl: string;
    siteUrl: string;
    videoUrl: string;
    demoUrl: string;
    /** Name of the demo page when the product video has its own link. */
    technicalDetails: string;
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
        otherProjects: 'Other projects',
        personalSite: 'Visit my personal site',
        status: 'Status',
        liveUrl: 'Visit live site',
        siteUrl: 'Product page',
        videoUrl: 'Product video',
        demoUrl: 'Demo video & details',
        technicalDetails: 'Technical details',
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
        otherProjects: 'Diğer projeler',
        personalSite: 'Kişisel siteme git',
        status: 'Durum',
        liveUrl: 'Siteyi aç',
        siteUrl: 'Ürün sayfası',
        videoUrl: 'Tanıtım videosu',
        demoUrl: 'Demo videosu ve detaylar',
        technicalDetails: 'Teknik detaylar',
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
