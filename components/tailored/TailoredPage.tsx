'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import { ProjectDialog } from '@/components/landing/ProjectDialog';
import { useGallery } from '@/components/landing/useGallery';
import { useLandingTheme } from '@/components/landing/useLandingTheme';
import type { CatalogProject } from '@/lib/tailored/catalog';
import type { Lang, Localized } from '@/lib/tailored/schema';
import { STRINGS } from '@/lib/tailored/strings';
import { localizeProfile, localizeProject } from '@/lib/tailored/view';
import { FeaturedProject } from './FeaturedProject';
import { FormattedText } from './FormattedText';
import { OtherProjects } from './OtherProjects';
import { ProfilePanel } from './ProfilePanel';
import { ResumeSections } from './ResumeSections';

interface TailoredPageProps {
    defaultLang: Lang;
    intro: Localized;
    /** Written for the job ad, by project id. The general list is used where one is missing. */
    projectWork?: Partial<Record<string, Record<Lang, string[]>>>;
    featured: CatalogProject[];
    others: CatalogProject[];
}

const GRID_BACKGROUND = {
    backgroundImage: 'linear-gradient(color-mix(in srgb, var(--lp-grid) 40%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--lp-grid) 40%, transparent) 1px, transparent 1px)',
    backgroundSize: '4rem 4rem',
};

const CONTROL = 'flex h-11 min-w-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 text-[var(--lp-fg)] transition-colors hover:bg-[var(--glass-hover)]';

export function TailoredPage({ defaultLang, intro, projectWork, featured, others }: TailoredPageProps) {
    const [lang, setLang] = useState(defaultLang);
    const gallery = useGallery<string>();
    const { theme, toggleTheme } = useLandingTheme();

    const strings = STRINGS[lang];
    const otherLang: Lang = lang === 'tr' ? 'en' : 'tr';
    const shown = featured.map(project => localizeProject(project, lang));
    const openProject = shown.find(project => project.id === gallery.open?.item);

    return (
        <main
            lang={lang}
            data-theme={theme}
            data-smooth-anchors
            className="min-h-[100dvh] bg-[var(--lp-bg)] text-[var(--lp-fg)] [overflow-wrap:anywhere] [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-2 [&_:focus-visible]:outline-[var(--lp-fg)]"
            style={GRID_BACKGROUND}
        >
            <div className="mx-auto max-w-[1280px] px-4 pb-16 pt-4 sm:px-8 lg:pb-24">
                <div className="mb-4 flex justify-end gap-2">
                    <button
                        type="button"
                        lang={otherLang}
                        onClick={() => setLang(otherLang)}
                        aria-label={strings.switchLanguage}
                        className={`${CONTROL} text-sm font-bold`}
                    >
                        {otherLang.toUpperCase()}
                    </button>
                    <button type="button" onClick={toggleTheme} aria-label={strings.toggleTheme} className={CONTROL}>
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>
                </div>

                <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)] lg:items-start lg:gap-12">
                    <ProfilePanel profile={localizeProfile(lang)} strings={strings} />

                    {/* Covers the grid lines so they do not run through the text. */}
                    <div className="-mx-4 grid min-w-0 gap-6 bg-[var(--lp-bg)] px-4 sm:mx-0 sm:px-0 lg:-mx-6 lg:-mt-4 lg:px-6 lg:pb-6 lg:pt-4">
                        <p className="mb-2 max-w-[60ch] text-pretty text-xl leading-relaxed lg:mt-8"><FormattedText text={intro[lang]} /></p>

                        <section id="projects" className="min-w-0 scroll-mt-8">
                            <h2 className="mb-5 font-space-grotesk text-2xl font-bold">{strings.projects}</h2>
                            {shown.map(project => (
                                <FeaturedProject
                                    key={project.id}
                                    project={project}
                                    lang={lang}
                                    work={projectWork?.[project.id]?.[lang]}
                                    onOpenGallery={(thumbnail) => gallery.show(project.id, thumbnail)}
                                />
                            ))}
                        </section>

                        <OtherProjects projects={others.map(project => localizeProject(project, lang))} lang={lang} />

                        <ResumeSections lang={lang} />

                        <Link href="/" className="mt-6 inline-flex items-center gap-2 justify-self-start font-semibold underline underline-offset-4">
                            {strings.personalSite}
                            <ArrowRight size={16} aria-hidden />
                        </Link>
                    </div>
                </div>
            </div>

            {openProject?.preview && (
                <ProjectDialog project={openProject} preview={openProject.preview} lang={lang} thumbs={gallery.open?.thumbs} settled={gallery.open?.settled} onClose={gallery.close} />
            )}
        </main>
    );
}
