import type { ReactNode } from 'react';
import { ChevronLeft, ChevronRight, Github, Linkedin, Mail } from 'lucide-react';
import { RichText } from '@/components/ui/RichText';
import { profile, skills } from '@/data/portfolio';

const SOCIAL_LINKS = [
    { label: 'GitHub', href: profile.social.github, Icon: Github },
    { label: 'LinkedIn', href: profile.social.linkedin, Icon: Linkedin },
    { label: 'Email', href: profile.social.email, Icon: Mail },
];

function About() {
    return (
        <>
            <div className="mb-4 text-center">
                <h1 className="mb-1 font-space-grotesk text-2xl font-bold tracking-tighter text-[var(--lp-fg)]">{profile.name}</h1>
                <p className="font-mono text-sm text-electric">{profile.role}</p>
            </div>
            <RichText text={profile.bio} className="block max-w-full text-center text-sm leading-relaxed text-[var(--lp-text-muted)]" />
        </>
    );
}

function TechStack() {
    return (
        <div className="grid grid-cols-[min-content_1fr] gap-x-3 gap-y-1.5 text-left">
            {Object.entries(skills).map(([label, items]) => (
                <div key={label} className="contents">
                    <div className="mt-0.5 text-right font-mono text-[11px] font-bold uppercase leading-tight text-electric/60">{label}</div>
                    <div className="text-xs leading-tight text-[var(--lp-text-muted)]">{items.join(' · ')}</div>
                </div>
            ))}
        </div>
    );
}

function SocialLinks() {
    return (
        <div className="flex gap-3">
            {SOCIAL_LINKS.map(({ label, href, Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} draggable={false} className="text-[var(--lp-text-muted)] transition-colors hover:text-[var(--lp-fg)]">
                    <Icon size={16} aria-hidden />
                </a>
            ))}
        </div>
    );
}

const Availability = () => (
    <div className="flex gap-4 font-mono text-[9px] text-[var(--lp-text-muted)]/50">
        <span>BASED IN TURKEY</span>
        <span>AVAILABLE</span>
    </div>
);

export const SHEETS = [
    { name: 'About', tab: 'ABOUT.md', body: <About />, footer: <SocialLinks /> },
    { name: 'Tech stack', tab: 'Tech_Stack', body: <TechStack />, footer: <Availability /> },
];

interface SheetProps {
    index: number;
    onStep: (direction: 1 | -1) => void;
}

/** The content of one card, with its own title bar and footer. */
export function Sheet({ index, onStep }: SheetProps) {
    const { tab, body, footer } = SHEETS[index];
    const arrow = (direction: 1 | -1, label: string, icon: ReactNode) => (
        <button type="button" data-step={direction} aria-label={label} onClick={() => onStep(direction)} className="p-1.5 text-[var(--lp-text-muted)]/60 transition-colors hover:text-[var(--lp-fg)]">
            {icon}
        </button>
    );
    return (
        <>
            <div className="mb-3 flex items-center justify-between">
                <div className="h-2.5 w-2.5 rounded-full bg-red-500/50" />
                <div className="font-mono text-[10px] uppercase tracking-widest text-[var(--lp-text-muted)]">{tab}</div>
                <div className="h-2.5 w-2.5 rounded-full bg-electric/50" />
            </div>
            <div className="min-h-[220px] flex-1">{body}</div>
            <div className="mt-3 flex items-center justify-between border-t border-[var(--lp-card-border)] pt-2">
                {footer}
                <div className="flex items-center gap-1">
                    {arrow(-1, 'Previous card', <ChevronLeft size={14} aria-hidden />)}
                    <div className="flex gap-1.5" aria-hidden>
                        {SHEETS.map(({ name }, i) => (
                            <span key={name} className={`h-1.5 w-1.5 rounded-full ${i === index ? 'bg-electric' : 'bg-[var(--lp-text-muted)]/20'}`} />
                        ))}
                    </div>
                    {arrow(1, 'Next card', <ChevronRight size={14} aria-hidden />)}
                </div>
            </div>
        </>
    );
}
