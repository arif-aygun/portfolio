import Image from 'next/image';
import type { ProjectPreview } from '@/data/portfolio';

/** Cropped 16:10 teaser: one browser shot, or two phone screens side by side. */
export function PreviewThumb({ preview }: { preview: ProjectPreview }) {
    if (preview.kind === 'phone') {
        return (
            <span className="flex aspect-[16/10] w-full justify-center gap-3 overflow-hidden rounded-lg bg-[var(--lp-card-layer-2)] pt-3">
                {preview.images.slice(0, 2).map(image => (
                    <Image
                        key={image.src}
                        src={image.src}
                        alt=""
                        width={1080}
                        height={2190}
                        sizes="130px"
                        draggable={false}
                        className="h-auto w-[38%] self-start rounded-xl border-2 border-black/70"
                    />
                ))}
            </span>
        );
    }

    // Both variants are rendered and CSS picks one, so the theme toggle needs no state
    // here. A lazy image with display: none is not downloaded.
    const light = preview.images.find(image => image.theme !== 'dark') ?? preview.images[0];
    const dark = preview.images.find(image => image.theme === 'dark');
    const variants = dark
        ? [{ src: light.src, visibility: 'in-[main[data-theme=dark]]:hidden' }, { src: dark.src, visibility: 'in-[main[data-theme=light]]:hidden' }]
        : [{ src: light.src, visibility: '' }];

    return (
        <span className="block aspect-[16/10] w-full overflow-hidden rounded-lg border border-black/10">
            {variants.map(({ src, visibility }) => (
                <Image
                    key={src}
                    src={src}
                    alt=""
                    width={1600}
                    height={1000}
                    sizes="344px"
                    draggable={false}
                    className={`h-full w-full object-cover ${visibility}`}
                />
            ))}
        </span>
    );
}
