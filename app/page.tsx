import { HomeShell } from '@/components/landing/HomeShell';
import { homeProjects } from '@/lib/tailored/catalog';
import { loadCatalog, readCatalog } from '@/lib/tailored/catalog-service';
import { getCatalogStore } from '@/lib/tailored/store';

// The connector refreshes the page after a change; this is the fallback. Seconds.
export const revalidate = 900;

// Only the build may fall back to the built-in projects. Later a failure keeps the last good page.
const isBuild = process.env.NEXT_PHASE === 'phase-production-build';

export default async function Home() {
    const catalog = await (isBuild ? loadCatalog : readCatalog)(getCatalogStore());
    return <HomeShell projects={homeProjects(catalog)} />;
}
