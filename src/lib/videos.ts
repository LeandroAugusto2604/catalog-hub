export const MAX_VIDEOS = 2;
export const MAX_VIDEO_SECONDS = 60;
export const MAX_VIDEO_MB = 50;

/**
 * Lista de vídeos de um produto: até MAX_VIDEOS endereços.
 * Quando a lista está vazia, aceita o campo antigo (um único vídeo) como fallback.
 */
export function normalizeVideos(videoUrls: unknown, videoUrl?: string | null): string[] {
  const list = Array.isArray(videoUrls)
    ? videoUrls.filter((u): u is string => typeof u === "string" && u.trim() !== "")
    : [];
  if (list.length === 0) {
    return videoUrl && videoUrl.trim() !== "" ? [videoUrl.trim()] : [];
  }
  return list.slice(0, MAX_VIDEOS);
}
