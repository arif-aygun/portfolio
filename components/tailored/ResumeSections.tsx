import { ArrowUpRight } from 'lucide-react';
import { education, experience, skillGroups, type ResumeEntry } from '@/data/resume';
import type { Lang } from '@/lib/tailored/schema';
import { STRINGS } from '@/lib/tailored/strings';
import { WorkList } from './WorkList';

const HEADING = 'mb-5 font-space-grotesk text-2xl font-bold';

function Entry({ entry, lang }: { entry: ResumeEntry; lang: Lang }) {
    return (
        <article>
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                <h3 className="text-lg font-bold">{entry.title[lang]}</h3>
                <p className="text-sm">{entry.period[lang]}</p>
            </div>
            <p>{entry.place[lang]}</p>
            <div className="mt-2 max-w-[70ch]">
                <WorkList items={entry.points[lang]} />
            </div>
            {entry.link && (
                <a href={entry.link.href} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1 py-1 text-sm font-semibold underline underline-offset-4">
                    {entry.link.label[lang]}
                    <ArrowUpRight size={14} aria-hidden />
                </a>
            )}
        </article>
    );
}

/** Experience, skills and education: the same on every application page. */
export function ResumeSections({ lang }: { lang: Lang }) {
    const strings = STRINGS[lang];
    return (
        <>
            <section id="experience" className="mt-8 scroll-mt-8">
                <h2 className={HEADING}>{strings.experience}</h2>
                <div className="grid gap-8">
                    {experience.map(entry => <Entry key={entry.title.en} entry={entry} lang={lang} />)}
                </div>
            </section>
            <section id="skills" className="mt-8 scroll-mt-8">
                <h2 className={HEADING}>{strings.skills}</h2>
                <dl className="grid gap-x-8 gap-y-1 sm:grid-cols-[max-content_minmax(0,1fr)] sm:gap-y-3">
                    {skillGroups.map(group => (
                        <div key={group.name.en} className="contents">
                            <dt className="font-bold">{group.name[lang]}</dt>
                            <dd className="mb-2 sm:mb-0">{group.items[lang]}</dd>
                        </div>
                    ))}
                </dl>
            </section>
            <section id="education" className="mt-8 scroll-mt-8">
                <h2 className={HEADING}>{strings.education}</h2>
                <div className="grid gap-8">
                    {education.map(entry => <Entry key={entry.title.en} entry={entry} lang={lang} />)}
                </div>
            </section>
        </>
    );
}
