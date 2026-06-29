/**
 * Client-side helper for uploading kudos image attachments.
 *
 * Uploads up to 5 images to the `kudos-images` public storage bucket,
 * placing each file under the user's own folder ({uid}/{uuid}.{ext}) so
 * the per-folder INSERT policy is satisfied. Returns the public URL array
 * in the same order as the input files.
 */

import { createClient } from "@/lib/supabase/client";

const ALLOWED_TYPES = ["image/jpeg", "image/png"] as const;
const MAX_FILES = 5;

/** Map MIME type to file extension. */
function mimeToExt(type: string): string {
  return type === "image/jpeg" ? "jpg" : "png";
}

/**
 * Upload an array of image files to the kudos-images bucket.
 *
 * @param files - File objects to upload (1–5).
 * @param uid   - The authenticated user's UUID (used as the folder name).
 * @returns Array of public URLs in the same order as `files`.
 * @throws Error("image_count") if more than 5 files provided.
 * @throws Error("image_type") if any file has an unsupported MIME type.
 * @throws Error on Supabase storage failure.
 */
export async function uploadKudosImages(files: File[], uid: string): Promise<string[]> {
  if (files.length > MAX_FILES) {
    throw new Error("image_count");
  }

  for (const file of files) {
    if (!(ALLOWED_TYPES as readonly string[]).includes(file.type)) {
      throw new Error("image_type");
    }
  }

  const supabase = createClient();
  const urls: string[] = [];

  for (const file of files) {
    const ext = mimeToExt(file.type);
    const path = `${uid}/${crypto.randomUUID()}.${ext}`;

    const { error } = await supabase.storage
      .from("kudos-images")
      .upload(path, file, { upsert: false });

    if (error) throw new Error(`upload failed: ${error.message}`);

    const { data } = supabase.storage.from("kudos-images").getPublicUrl(path);
    urls.push(data.publicUrl);
  }

  return urls;
}
