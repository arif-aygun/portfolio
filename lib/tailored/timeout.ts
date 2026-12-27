/**
 * Runs `action` and rejects after `ms`, even if it ignores the abort signal.
 * An aborted write may still have reached the other side.
 */
export async function withTimeout<T>(ms: number, action: (signal: AbortSignal) => Promise<T>): Promise<T> {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
            const error = new Error(`Timed out after ${ms} ms`);
            controller.abort(error);
            reject(error);
        }, ms);
    });
    try {
        return await Promise.race([action(controller.signal), timeout]);
    } finally {
        clearTimeout(timer);
    }
}
