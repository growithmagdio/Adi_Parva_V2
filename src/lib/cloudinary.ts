/**
 * Cloudinary (free plan) stores product photos. Uploads use the unsigned preset
 * "adi_parva_products", which only accepts images into adi-parva/products and
 * cannot overwrite existing files.
 */
export const CLOUDINARY_CLOUD = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || 'kiyfdqzx';
export const CLOUDINARY_PRESET = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET || 'adi_parva_products';

export async function uploadToCloudinary(file: Blob, tag?: string): Promise<string> {
  const body = new FormData();
  body.append('file', file);
  body.append('upload_preset', CLOUDINARY_PRESET);
  if (tag) body.append('tags', tag);
  const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD}/image/upload`, { method: 'POST', body });
  const json = (await res.json().catch(() => ({}))) as { secure_url?: string; error?: { message?: string } };
  if (!res.ok || !json.secure_url) {
    throw new Error(`Photo upload failed${json.error?.message ? `: ${json.error.message}` : ''}. Please try again.`);
  }
  // Serve an auto-format, auto-quality version capped at 1600px.
  return json.secure_url.replace('/image/upload/', '/image/upload/f_auto,q_auto,c_limit,w_1600/');
}
