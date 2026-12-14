import { CROP_WORKING_SIZE, FACE_IMAGE_QUALITY, FACE_IMAGE_SIZE } from '../config';
import { workingSize, type SourceSquare } from './cropMath';

/**
 * Opens a photo file from the camera or gallery and returns a canvas with it,
 * shrunk if it's huge. Browsers turn phone photos the right way up
 * automatically when drawing them (the "EXIF orientation" in the file).
 * Throws if the photo can't be opened (for example a format this browser
 * doesn't understand).
 */
export async function loadPhoto(file: Blob): Promise<HTMLCanvasElement> {
  const image = await blobToImage(file);
  try {
    const size = workingSize(image.naturalWidth, image.naturalHeight, CROP_WORKING_SIZE);
    if (size.width === 0 || size.height === 0) throw new Error('Empty photo');
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('No drawing support');
    ctx.drawImage(image, 0, 0, size.width, size.height);
    return canvas;
  } finally {
    URL.revokeObjectURL(image.src);
  }
}

/**
 * Turns an image file into a loaded <img>. The caller should revoke
 * `image.src` with URL.revokeObjectURL when finished with it.
 */
export async function blobToImage(blob: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(blob);
  const image = new Image();
  image.src = url;
  try {
    await image.decode();
  } catch (error) {
    // Some Safari versions refuse decode() for very large photos even though
    // the picture loads fine, so wait for a normal load before giving up.
    const loaded = await new Promise<boolean>((resolve) => {
      if (image.complete) {
        resolve(image.naturalWidth > 0);
        return;
      }
      image.onload = () => resolve(true);
      image.onerror = () => resolve(false);
    });
    if (!loaded) {
      URL.revokeObjectURL(url);
      throw error;
    }
  }
  return image;
}

/** Cuts the chosen square out of the photo and saves it as a small JPEG. */
export function cropToFace(photo: HTMLCanvasElement, square: SourceSquare): Promise<Blob> {
  const canvas = document.createElement('canvas');
  canvas.width = FACE_IMAGE_SIZE;
  canvas.height = FACE_IMAGE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) return Promise.reject(new Error('No drawing support'));
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photo, square.x, square.y, square.size, square.size, 0, 0, FACE_IMAGE_SIZE, FACE_IMAGE_SIZE);
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Could not save the face'))),
      'image/jpeg',
      FACE_IMAGE_QUALITY,
    );
  });
}
