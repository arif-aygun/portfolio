import { Github, Linkedin, Mail } from 'lucide-react';
import { RichText } from '@/components/ui/RichText';
import { profile as siteProfile } from '@/data/portfolio';

const LINKS = [
    { label: 'GitHub', href: siteProfile.social.github, Icon: Github },
    { label: 'LinkedIn', href: siteProfile.social.linkedin, Icon: Linkedin },
    { label: 'Email', href: siteProfile.social.email, Icon: Mail },
];

export function ProfilePanel({ profile }: { profile: { name: string; role: string; bio: string } }) {
    return (
        <header className="rounded-2xl border-2 border-[var(--lp-card-border)] bg-[var(--lp-card-bg)] p-6 shadow-[6px_6px_0_var(--lp-card-layer-2)] lg:sticky lg:top-8">
            <h1 className="text-3xl font-bold tracking-tight">{profile.name}</h1>
            <p className="mb-4 mt-1 font-mono text-sm text-electric">{profile.role}</p>
            <RichText text={profile.bio} className="block text-[15px] leading-relaxed text-[var(--lp-text-muted)]" />
            <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--lp-card-border)] pt-4">
                {LINKS.map(({ label, href, Icon }) => (
                    <li key={label}>
                        <a href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 py-1 text-sm underline-offset-4 hover:underline">
                            <Icon size={16} aria-hidden />
                            {label}
                        </a>
                    </li>
                ))}
            </ul>
        </header>
    );
}
