// src/features/auth/utils.ts
// Auth utility functions – independently testable, no React dependencies.

/**
 * Extracts a human-readable error message from an RTK Query / fetch error or Error instance.
 */
export function extractAuthErrorMessage(err: unknown, fallback: string): string {
  if (typeof err === 'object' && err !== null) {
    if ('data' in err) {
      const data = (err as {data?: unknown}).data;
      if (typeof data === 'object' && data !== null && 'message' in data) {
        const msg = (data as {message?: unknown}).message;
        if (typeof msg === 'string' && msg.trim().length > 0) {
          return msg.trim();
        }
      }
    }
    if ('status' in err && (err as {status?: unknown}).status === 'FETCH_ERROR') {
      return 'Network error. Please check your connection and try again.';
    }
    if (err instanceof Error && err.message.trim().length > 0) {
      return err.message.trim();
    }
  }
  return fallback;
}
