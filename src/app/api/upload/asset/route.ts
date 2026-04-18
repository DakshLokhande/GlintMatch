import { NextResponse } from "next/server";
import { uploadUserAsset, type UserAssetKind } from "@/lib/cloudinary";

const KINDS: UserAssetKind[] = ["cv", "profile", "certificate"];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { file, kind } = body as { file?: string; kind?: string };

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!kind || !KINDS.includes(kind as UserAssetKind)) {
      return NextResponse.json(
        { error: "kind must be cv, profile, or certificate" },
        { status: 400 }
      );
    }

    const url = await uploadUserAsset(file, kind as UserAssetKind);
    return NextResponse.json({ url });
  } catch (err) {
    console.error("upload/asset:", err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
