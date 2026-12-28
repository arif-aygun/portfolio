import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { TailoredPage } from '@/components/tailored/TailoredPage';
import { visibleProjects } from '@/lib/tailored/catalog';
import { loadCatalog } from '@/lib/tailored/catalog-service';
import type { Application } from '@/lib/tailored/schema';
import { readApplication } from '@/lib/tailored/service';
import { normalizeSlug } from '@/lib/tailored/slug';
import { getCatalogStore, getStore } from '@/lib/tailored/store';
import { selectProjects } from '@/lib/tailored/view';

// Read on every visit, so an update shows at once.
export const dynamic = 'force-dynamic';

// Title and description stay the site's own: a link preview must not name the company.
export const metadata: Metadata = {
    robots: { index: false, follow: false },
};

/** Next.js passes the address part still encoded, so a pasted comma arrives as %2C. */
function readSlug(param: string): string | null {
    try {
        return normalizeSlug(decodeURIComponent(param));
    } catch {
        return null; // broken percent code: not one of our links
    }
}

/** Pages saved with the earlier single text show it as one item. */
function workFor({ projectWork, projectTexts = {} }: Application) {
    const earlier = Object.fromEntries(Object.entries(projectTexts).map(([id, { tr, en }]) => [id, { tr: [tr], en: [en] }]));
    return { ...earlier, ...projectWork };
}

async function loadPage(param: string) {
    const slug = readSlug(param);
    if (!slug) return null;
    try {
        const [app, catalog] = await Promise.all([readApplication(getStore(), slug), loadCatalog(getCatalogStore())]);
        const selection = app && selectProjects(app.projectIds, visibleProjects(catalog));
        return selection && { defaultLang: app.defaultLang, intro: app.intro, projectWork: workFor(app), ...selection };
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
