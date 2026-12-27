import { createPortfolioMcpHandler } from '@/lib/tailored/mcp';
import { getKnowledgeStore, getStore } from '@/lib/tailored/store';

const handler = createPortfolioMcpHandler(getStore, getKnowledgeStore, () => process.env.PORTFOLIO_MCP_KEY);

export { handler as GET, handler as POST };
