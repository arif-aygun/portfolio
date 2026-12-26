import Image from 'next/image';
import type { ProjectPreview } from '@/data/portfolio';

/** Cropped 16:10 teaser: one browser shot, or two phone screens side by side. `large` loads sharper images. */
export function PreviewThumb({ preview, large = false }: { preview: ProjectPreview; large?: boolean }) {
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
                        sizes={large ? '(max-width: 1280px) 35vw, 170px' : '130px'}
                        draggable={false}
                        className="h-auto w-[38%] self-start rounded-xl border-2 border-black/70"
                    />
                ))}
            </span>
        );
    }

    return (
        <span className="block aspect-[16/10] w-full overflow-hidden rounded-lg border border-black/10">
            <Image
                src={preview.images[0].src}
                alt=""
                width={1600}
                height={1000}
                sizes={large ? '(max-width: 1280px) 90vw, 440px' : '344px'}
                draggable={false}
                className="h-full w-full object-cover"
            />
        </span>
    );
}
