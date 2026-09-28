import { supabase } from "./supabaseClient";

export const STARBOOKS_IMAGES_BUCKET = "starbooks-images";

const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function sanitizeFileName(name) {
  return String(name || "photo")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 80);
}

function fileExtension(file) {
  const fromName = file.name?.split(".").pop()?.toLowerCase();
  if (fromName && ["jpg", "jpeg", "png", "webp", "gif"].includes(fromName)) return fromName;
  const map = {
    "image/jpeg": "jpg",
    "image/jpg": "jpg",
    "image/png": "png",
    "image/webp": "webp",
    "image/gif": "gif",
  };
  return map[file.type] || "jpg";
}

export function validateStarbooksImageFile(file) {
  if (!file) return "No file selected.";
  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return "Only JPEG, PNG, WebP, or GIF images are allowed.";
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return "Image must be 10 MB or smaller.";
  }
  return null;
}

export async function uploadStarbooksImageToBucket(file, unitId) {
  const validationError = validateStarbooksImageFile(file);
  if (validationError) throw new Error(validationError);
  if (!unitId) throw new Error("Select a STARBOOKS unit first.");

  const ext = fileExtension(file);
  const base = sanitizeFileName(file.name?.replace(/\.[^.]+$/, "") || "photo");
  const storagePath = `${unitId}/${Date.now()}-${base}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STARBOOKS_IMAGES_BUCKET)
    .upload(storagePath, file, {
      cacheControl: "3600",
      upsert: false,
      contentType: file.type,
    });

  if (uploadError) {
    const msg = uploadError.message || "Upload failed";
    if (/bucket not found/i.test(msg)) {
      throw new Error(
        'Storage bucket "starbooks-images" is missing. Run database/setup_starbooks_images_storage_bucket.sql in Supabase SQL Editor.'
      );
    }
    throw new Error(msg);
  }

  const { data: urlData } = supabase.storage.from(STARBOOKS_IMAGES_BUCKET).getPublicUrl(storagePath);

  return {
    publicUrl: urlData.publicUrl,
    storagePath,
  };
}

export async function removeStarbooksImageFromBucket(storagePath) {
  if (!storagePath) return;
  const { error } = await supabase.storage.from(STARBOOKS_IMAGES_BUCKET).remove([storagePath]);
  if (error) console.warn("Could not remove file from storage:", error.message);
}
