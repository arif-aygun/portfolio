import Image from 'next/image';
import type { ProjectPreview } from '@/data/portfolio';

/** Cropped 16:10 teaser: one browser shot, or two phone screens side by side. `small` fits a thumbnail next to text. */
export function PreviewThumb({ preview, small = false }: { preview: ProjectPreview; small?: boolean }) {
    if (preview.kind === 'phone') {
        return (
            <span className={`flex aspect-[16/10] w-full justify-center overflow-hidden rounded-lg bg-[var(--lp-card-layer-2)] ${small ? 'gap-1.5 pt-1.5' : 'gap-3 pt-3'}`}>
                {preview.images.slice(0, 2).map(image => (
                    <Image
                        key={image.src}
                        src={image.src}
                        alt=""
                        width={1080}
                        height={2190}
                        sizes={small ? '54px' : '130px'}
                        draggable={false}
                        className={`h-auto w-[38%] self-start border-black/70 ${small ? 'rounded border' : 'rounded-xl border-2'}`}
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
                sizes={small ? '140px' : '344px'}
                draggable={false}
                className="h-full w-full object-cover"
            />
        </span>
    );
}
