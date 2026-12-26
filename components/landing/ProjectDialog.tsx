'use client';

import Image from 'next/image';
import { useEffect, useRef } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, X } from 'lucide-react';
import type { Project, ProjectPreview } from '@/data/portfolio';
import type { Lang } from '@/lib/tailored/schema';
import { STRINGS } from '@/lib/tailored/strings';
import { projectLinks } from '@/lib/tailored/view';

interface ProjectDialogProps {
    project: Project;
    preview: ProjectPreview;
    onClose: () => void;
    /** Language of the labels; `project` must already be in it. */
    lang?: Lang;
}

const ICON_BUTTON = 'rounded-full border border-[var(--glass-border)] bg-[var(--lp-card-bg)] p-2 text-[var(--lp-fg)] transition-colors hover:bg-[var(--lp-card-layer-2)]';

export function ProjectDialog({ project, preview, onClose, lang = 'en' }: ProjectDialogProps) {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const isPhone = preview.kind === 'phone';

    useEffect(() => {
        const dialog = dialogRef.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);

    const scrollTrack = (direction: 1 | -1) => {
        const track = trackRef.current;
        track?.scrollBy({ left: direction * track.clientWidth * (isPhone ? 0.6 : 1) });
    };

    const strings = STRINGS[lang];
    const links = projectLinks(project, lang);

    return (
        <dialog
            ref={dialogRef}
            aria-labelledby="project-dialog-title"
            onClose={onClose}
            onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
            onKeyDown={(e) => {
                if (e.key === 'ArrowRight') { e.preventDefault(); scrollTrack(1); }
                if (e.key === 'ArrowLeft') { e.preventDefault(); scrollTrack(-1); }
            }}
            data-lenis-prevent
            className="m-auto max-h-[92dvh] w-[min(60rem,94vw)] overflow-y-auto overscroll-contain rounded-2xl border-2 border-[var(--lp-card-border)] bg-[var(--lp-card-bg)] p-0 text-[var(--lp-fg)] shadow-2xl backdrop:bg-black/60"
        >
            <div className="flex flex-col gap-4 p-4 md:p-6">
                <div className="flex items-center justify-between gap-4">
                    <h2 id="project-dialog-title" className="text-2xl font-bold tracking-tight">{project.title}</h2>
                    <div className="flex gap-2">
                        {preview.images.length > 1 && (
                            <>
                                <button type="button" onClick={() => scrollTrack(-1)} aria-label={strings.previousImage} className={ICON_BUTTON}>
                                    <ChevronLeft size={18} />
                                </button>
                                <button type="button" onClick={() => scrollTrack(1)} aria-label={strings.nextImage} className={ICON_BUTTON}>
                                    <ChevronRight size={18} />
                                </button>
                            </>
                        )}
                        <button type="button" onClick={onClose} aria-label={strings.closePreview} className={ICON_BUTTON}>
                            <X size={18} />
                        </button>
                    </div>
                </div>

                <div
                    ref={trackRef}
                    className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth motion-reduce:scroll-auto"
                >
                    {preview.images.map(image => (
                        <Image
                            key={image.src}
                            src={image.src}
                            alt={image.alt}
                            width={isPhone ? 1080 : 1600}
                            height={isPhone ? 2190 : 1000}
                            sizes={isPhone ? '300px' : '(max-width: 1024px) 94vw, 912px'}
                            className={isPhone
                                ? 'h-[min(56dvh,34rem)] w-auto shrink-0 snap-start rounded-3xl border-4 border-black/80'
                                : 'h-auto w-full shrink-0 snap-start self-start rounded-lg border border-[var(--lp-card-border)]'}
                        />
                    ))}
                </div>

                <p className="max-w-[65ch] text-sm leading-relaxed text-[var(--lp-text-muted)]">{project.description}</p>
                {project.status && (
                    <p className="font-mono text-xs text-[var(--lp-text-muted)]">{strings.status}: {project.status}</p>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <ul className="flex flex-wrap gap-1.5">
                        {project.tags.map(tag => (
                            <li key={tag} className="rounded-sm border border-[var(--lp-card-border)] px-2 py-0.5 font-mono text-xs text-[var(--lp-text-muted)]">
                                {tag}
                            </li>
                        ))}
                    </ul>
                    <div className="flex flex-wrap gap-4">
                        {links.map(link => (
                            <a
                                key={link.label}
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4"
                            >
                                {link.label}
                                <ArrowUpRight size={14} />
                            </a>
                        ))}
                    </div>
                </div>
            </div>
        </dialog>
    );
}
