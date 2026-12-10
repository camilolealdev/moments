const MAPS_ORIGIN = "https://www.google.com/maps/search/";
const YOUTUBE_ORIGIN = "https://www.youtube.com/results";

function requireSearch(value: string, label: string): string {
  const clean = value.trim();
  if (!clean) throw new Error(`${label} no puede estar vacío`);
  return clean;
}

export function buildGoogleMapsSearchUrl(query: string): string {
  const clean = requireSearch(query, "La búsqueda");
  return `${MAPS_ORIGIN}?api=1&query=${encodeURIComponent(clean)}`;
}

export function buildYouTubeSearchUrl(query: string): string {
  const clean = requireSearch(query, "La búsqueda");
  return `${YOUTUBE_ORIGIN}?search_query=${encodeURIComponent(clean)}`;
}

export function buildAuthorizedResourceUrl(rawUrl: string, allowedHosts: readonly string[]): string {
  const url = new URL(rawUrl);
  if (url.protocol !== "https:" || !allowedHosts.includes(url.hostname)) {
    throw new Error("Recurso externo no autorizado");
  }
  return url.toString();
}
