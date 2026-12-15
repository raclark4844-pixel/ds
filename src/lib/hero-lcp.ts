export const heroImageSizes = "(min-width: 72rem) 72rem, 100vw";

export const heroSources: Record<string, readonly { type: string; srcSet: string }[]> = {
  "/media/automation-pulse.jpg": [
    {
      type: "image/avif",
      srcSet: "/media/automation-pulse-800.avif 800w, /media/automation-pulse-1600.avif 1600w",
    },
    {
      type: "image/webp",
      srcSet: "/media/automation-pulse-800.webp 800w, /media/automation-pulse-1600.webp 1600w",
    },
  ],
  "/media/digital-grid.jpg": [
    {
      type: "image/avif",
      srcSet: "/media/digital-grid-800.avif 800w, /media/digital-grid-1600.avif 1600w",
    },
    {
      type: "image/webp",
      srcSet: "/media/digital-grid-800.webp 800w, /media/digital-grid-1600.webp 1600w",
    },
  ],
  "/media/growth-rays.jpg": [
    {
      type: "image/avif",
      srcSet: "/media/growth-rays-896.avif 896w, /media/growth-rays-1792.avif 1792w",
    },
    {
      type: "image/webp",
      srcSet: "/media/growth-rays-896.webp 896w, /media/growth-rays-1792.webp 1792w",
    },
  ],
};

/** Preload the AVIF candidate for a hero that is the page's LCP image. */
export function heroLcpPreload(src: string) {
  const avif = (heroSources[src] ?? []).find((source) => source.type === "image/avif");
  const href = avif?.srcSet.split(",")[0]?.trim().split(/\s+/)[0];
  if (!avif || !href) return null;
  return {
    rel: "preload" as const,
    as: "image" as const,
    href,
    type: avif.type,
    imageSrcSet: avif.srcSet,
    imageSizes: heroImageSizes,
    fetchPriority: "high" as const,
  };
}
