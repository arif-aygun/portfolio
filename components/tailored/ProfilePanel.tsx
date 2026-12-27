import Link from 'next/link';
import { ArrowRight, Github, Linkedin, Mail } from 'lucide-react';
import { profile as siteProfile } from '@/data/portfolio';
import type { UiStrings } from '@/lib/tailored/strings';

const LINKS = [
    { label: 'GitHub', href: siteProfile.social.github, Icon: Github },
    { label: 'LinkedIn', href: siteProfile.social.linkedin, Icon: Linkedin },
    { label: 'Email', href: siteProfile.social.email, Icon: Mail },
];
const SECTIONS = ['projects', 'experience', 'skills', 'education'] as const;

/** The bio's tooltip links do not fit a narrow column; the education section has the full name. */
const plainText = (richText: string) => richText.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');

interface ProfilePanelProps {
    profile: { name: string; role: string; bio: string };
    strings: UiStrings;
}

export function ProfilePanel({ profile, strings }: ProfilePanelProps) {
    return (
        <div className="lg:sticky lg:top-8">
            <header className="rounded-2xl border-2 border-[var(--lp-card-border)] bg-[var(--lp-card-bg)] p-6 shadow-[6px_6px_0_var(--lp-card-layer-2)]">
                <h1 className="font-space-grotesk text-3xl font-bold tracking-tight">{profile.name}</h1>
                <p className="mb-4 mt-1 font-semibold">{profile.role}</p>
                <p className="leading-relaxed">{plainText(profile.bio)}</p>
                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1">
                    {LINKS.map(({ label, href, Icon }) => (
                        <li key={label}>
                            <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline">
                                <Icon size={16} aria-hidden />
                                {label}
                            </a>
                        </li>
                    ))}
                </ul>
            </header>
            <nav aria-label={strings.sections} className="mt-8 hidden px-6 lg:block">
                <ul>
                    {SECTIONS.map(id => (
                        <li key={id}>
                            <a href={`#${id}`} className="inline-block py-1.5 font-semibold underline-offset-4 hover:underline">{strings[id]}</a>
                        </li>
                    ))}
                </ul>
            </nav>
            <Link href="/" className="mt-4 hidden min-h-11 items-center gap-2 px-6 lg:inline-flex font-semibold underline underline-offset-4">
                {strings.fullPortfolio}
                <ArrowRight size={16} aria-hidden />
            </Link>
        </div>
    );
}
