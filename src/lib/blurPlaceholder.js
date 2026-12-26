/**
 * Tiny dark-navy blur placeholder for next/image to prevent CLS
 * without bloating HTML or adding external requests.
 */
export const BLUR_PLACEHOLDER_DATA_URL =
  "data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTYiIGhlaWdodD0iMTAiIHZpZXdCb3g9IjAgMCAxNiAxMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMTYiIGhlaWdodD0iMTAiIGZpbGw9IiMwOTEzMkIiLz48L3N2Zz4=";

/**
 * Helper to prefetch an optimized image URL when a visitor hovers/touches a card.
 */
const prefetchedUrls = new Set();

export function prefetchImageUrl(url, width = 1600) {
  if (typeof window === "undefined" || !url) return;
  const key = `${url}@${width}`;
  if (prefetchedUrls.has(key)) return;
  prefetchedUrls.add(key);

  const img = new window.Image();
  img.decoding = "async";
  if (url.startsWith("/") && !url.startsWith("/_next/")) {
    img.src = `/_next/image?url=${encodeURIComponent(url)}&w=${width}&q=75`;
  } else {
    img.src = url;
  }
}
