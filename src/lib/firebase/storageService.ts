import { requireAdminUser } from './authService';

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_IMAGE_SOURCE_BYTES = 25 * 1024 * 1024;

// Backward-compatible constants
export const MAX_GALLERY_IMAGE_BYTES = MAX_IMAGE_BYTES;
export const MAX_GALLERY_SOURCE_BYTES = MAX_IMAGE_SOURCE_BYTES;

const OPTIMIZE_ABOVE_BYTES = 2 * 1024 * 1024;
const MAX_IMAGE_WIDTH = 1920;

const UPLOAD_API_URL =
  import.meta.env.VITE_UPLOAD_API_URL || 'http://localhost:5000/api/upload';

export const ACCEPTED_IMAGE_MIME_TYPES =
  'image/jpeg,image/png,image/webp,image/gif';

const supportedImageTypes = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

const extensionTypes: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
};

export type ImageStorageDirectory =
  | 'gallery'
  | 'products/images'
  | 'industries/images'
  | 'projects/images'
  | 'projects/gallery';

export interface UploadedImageAsset {
  imageUrl: string;
  imagePath: string;
}

export type GalleryImageAsset = UploadedImageAsset;

export function validateImageFile(
  file: File,
  maxSourceBytes: number = MAX_IMAGE_SOURCE_BYTES
): string {
  const nameParts = file.name.split('.');
  const extension = nameParts.length > 1 ? nameParts.pop()?.toLowerCase() ?? '' : '';
  const extensionMime = extension ? extensionTypes[extension] : undefined;

  if (extension && !extensionMime) {
    throw new Error('Unsupported file extension. Choose a JPEG, PNG, WebP, or GIF image.');
  }

  if (file.type && !supportedImageTypes.has(file.type)) {
    throw new Error('Choose a valid JPEG, PNG, WebP, or GIF image.');
  }

  const contentType = file.type || extensionMime;
  if (!contentType || !supportedImageTypes.has(contentType)) {
    throw new Error('Choose a JPEG, PNG, WebP, or GIF image.');
  }

  if (file.size === 0) {
    throw new Error('The selected image is empty.');
  }

  if (file.size > maxSourceBytes) {
    const maxMb = Math.round((maxSourceBytes / (1024 * 1024)) * 10) / 10;
    throw new Error(`Images must be ${maxMb} MB or smaller.`);
  }

  return contentType;
}

export function validateGalleryImageFile(file: File): string {
  return validateImageFile(file);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('The selected file could not be read as an image.'));
    };
    image.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  contentType: string,
  quality: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('The image could not be optimized in this browser.'));
          return;
        }
        resolve(blob);
      },
      contentType,
      quality
    );
  });
}

async function prepareImageForUpload(
  file: File,
  originalContentType: string,
  maxUploadBytes: number
): Promise<{ blob: Blob; contentType: string }> {
  if (originalContentType === 'image/gif') {
    await loadImage(file);
    if (file.size > maxUploadBytes) {
      const maxMb = Math.round((maxUploadBytes / (1024 * 1024)) * 10) / 10;
      throw new Error(`Animated GIF files must be ${maxMb} MB or smaller to preserve animation.`);
    }
    return { blob: file, contentType: originalContentType };
  }

  const image = await loadImage(file);
  const scale = Math.min(1, MAX_IMAGE_WIDTH / image.naturalWidth);
  const needsOptimization =
    file.size > OPTIMIZE_ABOVE_BYTES ||
    file.size > maxUploadBytes ||
    scale < 1 ||
    file.type !== originalContentType;

  if (!needsOptimization) {
    return { blob: file, contentType: originalContentType };
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const context = canvas.getContext('2d');
  if (!context) {
    throw new Error('Image optimization is not supported by this browser.');
  }
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const outputType =
    originalContentType === 'image/png' ? 'image/webp' : originalContentType;
  let optimized = await canvasToBlob(canvas, outputType, 0.84);
  if (optimized.size > maxUploadBytes) {
    optimized = await canvasToBlob(canvas, outputType, 0.68);
  }
  if (!supportedImageTypes.has(optimized.type)) {
    throw new Error('This browser could not produce a supported optimized image.');
  }
  if (optimized.size > maxUploadBytes) {
    const maxMb = Math.round((maxUploadBytes / (1024 * 1024)) * 10) / 10;
    throw new Error(`The optimized image is still larger than the ${maxMb} MB upload limit.`);
  }

  return { blob: optimized, contentType: optimized.type };
}

function getFileExtension(contentType: string): string {
  switch (contentType) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/gif':
      return 'gif';
    default:
      throw new Error('The image format is not supported for upload.');
  }
}

function safeFileName(fileName: string): string {
  const nameWithoutExtension = fileName.replace(/\.[^.]+$/, '');
  const cleaned = nameWithoutExtension
    .normalize('NFKD')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return cleaned || 'image';
}

export async function uploadManagedImage(
  file: File,
  directory: ImageStorageDirectory,
  onProgress: (progress: number) => void,
  options?: { maxUploadBytes?: number; maxSourceBytes?: number }
): Promise<UploadedImageAsset> {
  await requireAdminUser();
  const maxUploadBytes = Math.min(options?.maxUploadBytes ?? MAX_IMAGE_BYTES, MAX_IMAGE_BYTES);
  const maxSourceBytes = options?.maxSourceBytes ?? MAX_IMAGE_SOURCE_BYTES;

  const originalContentType = validateImageFile(file, maxSourceBytes);
  const { blob, contentType } = await prepareImageForUpload(
    file,
    originalContentType,
    maxUploadBytes
  );

  if (blob.size > maxUploadBytes) {
    const maxMb = Math.round((maxUploadBytes / (1024 * 1024)) * 10) / 10;
    throw new Error(`The image must be ${maxMb} MB or smaller after optimization.`);
  }

  const uploadFileName = `${safeFileName(file.name)}.${getFileExtension(contentType)}`;
  const formData = new FormData();
  formData.append('image', blob, uploadFileName);
  formData.append('directory', directory);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', UPLOAD_API_URL);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText) as {
            imageUrl?: string;
            imagePath?: string;
          };
          if (!data.imageUrl) {
            reject(new Error('Upload server did not return an image URL.'));
            return;
          }
          const filename = data.imageUrl.split('/').pop() ?? uploadFileName;
          resolve({
            imageUrl: data.imageUrl,
            imagePath: data.imagePath ?? filename,
          });
        } catch {
          reject(new Error('Invalid response from the upload server.'));
        }
      } else {
        try {
          const err = JSON.parse(xhr.responseText) as { error?: string };
          reject(new Error(err.error || 'Failed to upload image to server.'));
        } catch {
          reject(new Error(`Upload failed with status ${xhr.status}.`));
        }
      }
    };

    xhr.onerror = () => {
      reject(
        new Error(
          'Could not reach the upload server. Make sure your Express server is running on port 5000.'
        )
      );
    };

    xhr.send(formData);
  });
}

export async function uploadGalleryImage(
  file: File,
  onProgress: (progress: number) => void
): Promise<GalleryImageAsset> {
  return uploadManagedImage(file, 'gallery', onProgress);
}

const ALLOWED_STORAGE_PATH_PATTERN = /^[A-Za-z0-9/._-]+$/;

export function isManagedStoragePath(imagePath: string): boolean {
  return ALLOWED_STORAGE_PATH_PATTERN.test(imagePath);
}

export async function deleteManagedImage(imagePath: string): Promise<void> {
  await requireAdminUser();
  if (!isManagedStoragePath(imagePath)) {
    throw new Error('The stored image path is invalid; the file was not deleted.');
  }

  const filename = imagePath.split('/').pop();
  if (!filename) return;

  const response = await fetch(`${UPLOAD_API_URL}/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
  });

  if (!response.ok && response.status !== 404) {
    throw new Error('Could not delete the image from the server.');
  }
}

export async function deleteGalleryImage(imagePath: string): Promise<void> {
  return deleteManagedImage(imagePath);
}

export function getStorageOperationErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'The image could not be processed. Please try again.';
}