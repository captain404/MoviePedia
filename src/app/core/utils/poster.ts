export const PLACEHOLDER_POSTER = '/images/placeholder.svg';

export function resolvePosterUrl(poster: string | undefined | null): string {
  const trimmed = poster?.trim();
  if (!trimmed || trimmed === 'N/A') {
    return PLACEHOLDER_POSTER;
  }
  return trimmed;
}

export function handlePosterError(event: Event): void {
  const image = event.currentTarget as HTMLImageElement | null;
  if (image && image.src !== PLACEHOLDER_POSTER) {
    image.src = PLACEHOLDER_POSTER;
  }
}
