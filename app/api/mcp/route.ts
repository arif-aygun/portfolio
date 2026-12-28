import { revalidatePath } from 'next/cache';
import { createPortfolioMcpHandler } from '@/lib/tailored/mcp';
import { getCatalogStore, getKnowledgeStore, getStore } from '@/lib/tailored/store';

const handler = createPortfolioMcpHandler({
    getStore,
    getKnowledge: getKnowledgeStore,
    getCatalog: getCatalogStore,
    getKey: () => process.env.PORTFOLIO_MCP_KEY,
    refreshHome: () => revalidatePath('/'),
});

export { handler as GET, handler as POST };
