import { createPortfolioMcpHandler } from '@/lib/tailored/mcp';
import { getStore } from '@/lib/tailored/store';

const handler = createPortfolioMcpHandler(getStore, () => process.env.PORTFOLIO_MCP_KEY);

export { handler as GET, handler as POST };
