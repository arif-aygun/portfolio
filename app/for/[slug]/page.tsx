import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { TailoredPage } from '@/components/tailored/TailoredPage';
import { readApplication } from '@/lib/tailored/service';
import { normalizeSlug } from '@/lib/tailored/slug';
import { getStore } from '@/lib/tailored/store';
import { selectProjects } from '@/lib/tailored/view';

// Read on every visit, so an update shows at once.
export const dynamic = 'force-dynamic';

// Title and description stay the site's own: a link preview must not name the company.
export const metadata: Metadata = {
    robots: { index: false, follow: false },
};

async function loadPage(rawSlug: string) {
    const slug = normalizeSlug(rawSlug);
    if (!slug) return null;
    try {
        const app = await readApplication(getStore(), slug);
        const selection = app && selectProjects(app.projectIds);
        return selection && { defaultLang: app.defaultLang, focus: app.focus, intro: app.intro, ...selection };
    } catch (error) {
        console.error(`Could not load application page ${slug}:`, error);
        return null;
    }
}

export default async function ForPage({ params }: { params: Promise<{ slug: string }> }) {
    const page = await loadPage((await params).slug);
    // A sent link never ends in an error page.
    if (!page) redirect('/');
    return <TailoredPage {...page} />;
}
