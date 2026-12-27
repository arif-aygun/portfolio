'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Moon, Sun } from 'lucide-react';
import type { Project } from '@/data/portfolio';
import { ProjectDialog } from '@/components/landing/ProjectDialog';
import { useLandingTheme } from '@/components/landing/useLandingTheme';
import type { Lang, Localized } from '@/lib/tailored/schema';
import { STRINGS } from '@/lib/tailored/strings';
import { localizeProfile, localizeProject } from '@/lib/tailored/view';
import { FeaturedProject } from './FeaturedProject';
import { OtherProjects } from './OtherProjects';
import { ProfilePanel } from './ProfilePanel';
import { ResumeSections } from './ResumeSections';

interface TailoredPageProps {
    defaultLang: Lang;
    focus: Localized;
    intro: Localized;
    /** Written for the job ad, by project id. The general list is used where one is missing. */
    projectWork?: Partial<Record<string, Record<Lang, string[]>>>;
    featured: Project[];
    others: Project[];
}

const GRID_BACKGROUND = {
    backgroundImage: 'linear-gradient(color-mix(in srgb, var(--lp-grid) 40%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--lp-grid) 40%, transparent) 1px, transparent 1px)',
    backgroundSize: '4rem 4rem',
};

const CONTROL = 'flex h-11 min-w-11 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-bg)] px-3 text-[var(--lp-fg)] transition-colors hover:bg-[var(--glass-hover)]';

export function TailoredPage({ defaultLang, focus, intro, projectWork, featured, others }: TailoredPageProps) {
    const [lang, setLang] = useState(defaultLang);
    const [openId, setOpenId] = useState<string | null>(null);
    const { theme, toggleTheme } = useLandingTheme();

    const strings = STRINGS[lang];
    const otherLang: Lang = lang === 'tr' ? 'en' : 'tr';
    const shown = featured.map(project => localizeProject(project, lang));
    const openProject = shown.find(project => project.id === openId);

    return (
        <main
            lang={lang}
            data-theme={theme}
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
                        <div className="mb-2 max-w-[60ch]">
                            <p className="font-space-grotesk text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{focus[lang]}</p>
                            <p className="mt-3 text-lg leading-relaxed">{intro[lang]}</p>
                        </div>

                        <section id="projects" className="min-w-0 scroll-mt-8">
                            <h2 className="mb-5 font-space-grotesk text-2xl font-bold">{strings.projects}</h2>
                            {shown.map(project => (
                                <FeaturedProject
                                    key={project.id}
                                    project={project}
                                    lang={lang}
                                    work={projectWork?.[project.id]?.[lang]}
                                    onOpenGallery={() => setOpenId(project.id)}
                                />
                            ))}
                        </section>

                        <OtherProjects projects={others.map(project => localizeProject(project, lang))} lang={lang} />

                        <ResumeSections lang={lang} />

                        <Link href="/" className="mt-6 inline-flex items-center gap-2 justify-self-start font-semibold underline underline-offset-4">
                            {strings.fullPortfolio}
                            <ArrowRight size={16} aria-hidden />
                        </Link>
                    </div>
                </div>
            </div>

            {openProject?.preview && (
                <ProjectDialog project={openProject} preview={openProject.preview} lang={lang} onClose={() => setOpenId(null)} />
            )}
        </main>
    );
}
