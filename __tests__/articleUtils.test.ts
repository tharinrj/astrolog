import {
  formatPublishedDate,
  normalizeImageUrl,
} from '../src/features/articles/utils';

describe('normalizeImageUrl', () => {
  it('rewrites http:// URLs to https:// (case-insensitive)', () => {
    expect(normalizeImageUrl('http://example.com/photo.jpg')).toBe(
      'https://example.com/photo.jpg',
    );
    expect(normalizeImageUrl('HTTP://cdn.example.com/launch.png')).toBe(
      'https://cdn.example.com/launch.png',
    );
  });

  it('preserves https:// URLs and trims surrounding whitespace', () => {
    expect(normalizeImageUrl('https://spacenews.com/img.jpg')).toBe(
      'https://spacenews.com/img.jpg',
    );
    expect(normalizeImageUrl('  http://spacenews.com/img.jpg  ')).toBe(
      'https://spacenews.com/img.jpg',
    );
  });

  it('only rewrites the URL scheme at the start, leaving query values intact', () => {
    expect(normalizeImageUrl('https://img.example.com/?src=http://origin.test/a.jpg')).toBe(
      'https://img.example.com/?src=http://origin.test/a.jpg',
    );
  });

  it('returns empty string fallback for null, undefined, or blank inputs', () => {
    expect(normalizeImageUrl(null)).toBe('');
    expect(normalizeImageUrl(undefined)).toBe('');
    expect(normalizeImageUrl('')).toBe('');
    expect(normalizeImageUrl('   ')).toBe('');
  });
});

describe('formatPublishedDate', () => {
  it('formats a date into the expected human-readable short date', () => {
    // A local timestamp keeps this assertion independent of the runner's timezone.
    expect(formatPublishedDate('2026-11-28T12:00:00')).toBe('Nov 28, 2026');
  });

  it('uses the local calendar date for a timestamp with a timezone', () => {
    const timestamp = '2026-01-01T00:30:00Z';
    const localDate = new Date(timestamp);
    const months = [
      'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
      'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
    ];
    expect(formatPublishedDate(timestamp)).toBe(
      `${months[localDate.getMonth()]} ${localDate.getDate()}, ${localDate.getFullYear()}`,
    );
  });

  it('returns empty string for empty input and falls back for invalid date strings', () => {
    expect(formatPublishedDate('')).toBe('');
    expect(formatPublishedDate('not-a-valid-date')).toBe('not-a-valid-date');
  });
});
