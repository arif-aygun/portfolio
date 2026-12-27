import type { Lang } from './schema';

export interface UiStrings {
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
