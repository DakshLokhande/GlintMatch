import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

// ✅ CONFIG
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

// ✅ IMPORTANT → named export (NOT default)
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { file } = body;

    if (!file) {
      return NextResponse.json(
        { error: "No file provided" },
        { status: 400 }
      );
    }

    const uploaded = await cloudinary.uploader.upload(file, {
      folder: "jobs",
    });

    return NextResponse.json({
      url: uploaded.secure_url,
    });

  } catch (error) {
    console.error("UPLOAD ERROR:", error);

    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 }
    );
  }
}