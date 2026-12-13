export type PracticePrompt = {
  label: string;
  referenceImageUrl?: string;
  referenceVideoUrl?: string;
};

/** A still from a Cloudinary video (its frame at 1 s), for signs that have a video but no picture. */
export const videoFrameUrl = (videoUrl?: string | null) =>
  videoUrl?.includes("/video/upload/") ? videoUrl.replace("/video/upload/", "/video/upload/so_1/").replace(/\.\w+$/, ".jpg") : undefined;

export function categorySlug(title: string) {
  return title.trim().toLowerCase().replace(/\s+/g, "-");
}

/** The next sign without a star after `from` (wrapping around), or null once every sign has one. */
export function nextUnstarred(starred: ReadonlySet<number>, from: number, total: number): number | null {
  for (let step = 1; step <= total; step++) {
    const index = (from + step) % total;
    if (!starred.has(index)) return index;
  }
  return null;
}
