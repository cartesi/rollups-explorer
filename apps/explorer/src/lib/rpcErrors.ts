import { content } from "../content";

/**
 * Node error for a response over its size budget, which a list page with large
 * payloads can hit.
 */
export const responseSizeLimitExceeded = -31003;

/**
 * Whether the error, or any error that caused it, carries the JSON-RPC code.
 */
export const hasRpcErrorCode = (error: unknown, code: number): boolean => {
    for (let e = error; e instanceof Error; e = e.cause) {
        if ((e as { code?: unknown }).code === code) return true;
    }
    return false;
};

/**
 * React Query's default of three retries, except for a response too large for
 * the node, which fails the same way every time.
 */
export const retryQuery = (failureCount: number, error: unknown) =>
    failureCount < 3 && !hasRpcErrorCode(error, responseSizeLimitExceeded);

/**
 * Message for a failed list request: a hint to shrink the page when the node
 * rejected it as too large, the fallback otherwise.
 * @returns `undefined` when there is no error.
 */
export const listErrorMessage = (
    error: unknown,
    fallback: string,
): string | undefined => {
    if (error === null || error === undefined) return undefined;
    return hasRpcErrorCode(error, responseSizeLimitExceeded)
        ? content.global.error.responseTooLarge
        : fallback;
};
