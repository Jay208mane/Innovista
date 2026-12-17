const UPLOAD_API_URL =
  import.meta.env.VITE_UPLOAD_API_URL || 'http://localhost:5000/api/upload';

export async function uploadProjectImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);

  const response = await fetch(UPLOAD_API_URL, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to upload image');
  }

  const data: { imageUrl: string } = await response.json();
  return data.imageUrl;
}