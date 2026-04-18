import { NextResponse } from "next/server";
import { uploadUserAsset } from "@/lib/cloudinary";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { file } = body;

    if (!file || typeof file !== "string") {
      return NextResponse.json({ error: "Invalid file upload" }, { status: 400 });
    }

    const imageUrl = await uploadUserAsset(file, "profile");
    return NextResponse.json({ url: imageUrl });
  } catch (error) {
    console.error("upload-profile api error", error);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
