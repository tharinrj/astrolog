// src/features/articles/utils.ts
// Article utility functions – independently testable, no React dependencies

/**
 * Rewrites an http:// URL to https:// to prevent Android cleartext-traffic
 * blocks. Returns '' for null/undefined/empty values.
 */
export function normalizeImageUrl(url: string | null | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  return trimmed.replace(/^http:\/\//i, 'https://');
}

/**
 * Formats an ISO-8601 date string into a human-readable date.
 * e.g. "2026-11-28T14:30:00Z" → "Nov 28, 2026"
 * Falls back to the raw string when the date is unparseable.
 */
export function formatPublishedDate(isoString: string): string {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return isoString;
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
