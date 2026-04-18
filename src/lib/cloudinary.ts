import { v2 as cloudinary } from "cloudinary";

let configured = false;

function ensureConfigured() {
  if (configured) return;
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
    api_key: process.env.CLOUDINARY_API_KEY!,
    api_secret: process.env.CLOUDINARY_API_SECRET!,
  });
  configured = true;
}

export type UserAssetKind = "cv" | "profile" | "certificate";

/**
 * Upload a data URL or raw base64 string from the client to Cloudinary.
 * Returns the HTTPS asset URL to store in MongoDB.
 */
export async function uploadUserAsset(
  file: string,
  kind: UserAssetKind
): Promise<string> {
  if (!file || typeof file !== "string") {
    throw new Error("Invalid file payload");
  }

  ensureConfigured();

  const options =
    kind === "cv"
      ? { folder: "cvs", resource_type: "raw" as const }
      : kind === "profile"
        ? { folder: "profiles", resource_type: "auto" as const }
        : { folder: "certificates", resource_type: "auto" as const };

  const uploaded = await cloudinary.uploader.upload(file, options);
  return uploaded.secure_url;
}
