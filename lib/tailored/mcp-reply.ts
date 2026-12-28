import type { createMcpHandler } from 'mcp-handler';
import { ApplicationError } from './service';

export type Server = Parameters<Parameters<typeof createMcpHandler>[0]>[0];

const reply = (text: string, isError = false) => ({ content: [{ type: 'text' as const, text }], isError });

/** Runs a tool. Problems the caller can fix are explained; anything else is logged and kept private. */
export async function run(action: () => Promise<string>, failure: string) {
    try {
        return reply(await action());
    } catch (error) {
        if (error instanceof ApplicationError) return reply(error.message, true);
        console.error('Portfolio connector failed:', error);
        return reply(failure, true);
    }
}
