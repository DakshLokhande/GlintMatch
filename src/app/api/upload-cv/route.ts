import { NextResponse } from "next/server";
import { uploadUserAsset } from "@/lib/cloudinary";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import { extractSkills, extractTextFromPDF } from "@/lib/resume-parser";

let pdfParse: any = null;
try {
  // optional dependency - graceful if not installed
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  pdfParse = require("pdf-parse");
} catch {
  pdfParse = null;
}

function decodeBase64DataUrl(dataUrl: string): Buffer {
  const base64 = dataUrl.includes(",") ? dataUrl.split(",")[1] : dataUrl;
  return Buffer.from(base64, "base64");
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { file, userId } = body;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const url = await uploadUserAsset(file, "cv");

    let resumeText = "";
    let extractedSkills = [] as string[];

    try {
      const pdfBuffer = decodeBase64DataUrl(file);
      if (pdfParse) {
        const parsed = await pdfParse(pdfBuffer);
        resumeText = String(parsed.text ?? "");
      } else {
        // fallback: use plain text decode if pdf-parse unavailable
        resumeText = extractTextFromPDF(pdfBuffer);
      }
      extractedSkills = extractSkills(resumeText);
    } catch (e) {
      console.warn("CV parsing failed", e);
      resumeText = "";
      extractedSkills = [];
    }

    if (userId) {
      await connectDB();
      await User.findOneAndUpdate(
        { userId },
        {
          cvUrl: url,
          resumeText,
          extractedSkills,
          ...(resumeText ? { cvText: resumeText } : {}),
        },
        { upsert: false }
      );
    }

    return NextResponse.json({ url, resumeText, extractedSkills });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}