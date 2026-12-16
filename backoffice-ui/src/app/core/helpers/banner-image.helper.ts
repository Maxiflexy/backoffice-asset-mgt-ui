/** Banners are shown in a 3:1 (width:height) layout on the customer side. */
export const BANNER_ASPECT_RATIO = 3;

/** Allow a small 1% tolerance for rounding, e.g. 900x300 or 901x300. */
export const BANNER_ASPECT_RATIO_TOLERANCE = 0.03;

export interface ImageDimensions {
  width: number;
  height: number;
}

/** True when width is 3 times height (within tolerance). */
export function isBannerAspectRatio(width: number, height: number): boolean {
  if (width <= 0 || height <= 0) {
    return false;
  }
  return Math.abs(width / height - BANNER_ASPECT_RATIO) <= BANNER_ASPECT_RATIO_TOLERANCE;
}

export async function getImageDimensions(file: File): Promise<ImageDimensions> {
  const bitmap = await createImageBitmap(file);
  const dimensions = { width: bitmap.width, height: bitmap.height };
  bitmap.close?.();
  return dimensions;
}
