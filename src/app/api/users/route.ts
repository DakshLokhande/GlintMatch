import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Application from "@/models/Application";
import SavedJob from "@/models/SavedJob";
import { extractSkills } from "@/lib/resume-parser";

const PROFILE_KEYS = [
  "name",
  "email",
  "headline",
  "college",
  "degree",
  "year",
  "skills",
  "experience",
  "achievements",
  "radius",
  "cvText",
  "cvUrl",
  "profileImage",
  "certificateUrls",
  "github",
  "linkedin",
  "portfolio",
  "industry",
  "profileComplete",
  // ✅ NEW: Resume matching fields
  "resumeText",
  "extractedSkills",
] as const;

type ProfileKey = (typeof PROFILE_KEYS)[number];

function pickProfileBody(body: Record<string, unknown>) {
  const out: Partial<Record<ProfileKey, unknown>> = {};
  for (const key of PROFILE_KEYS) {
    if (body[key] !== undefined) {
      out[key] = body[key];
    }
  }
  return out;
}

/** Do not clear existing file URLs when the client omits a new upload. */
function stripEmptyAssetFields(
  patch: Partial<Record<ProfileKey, unknown>>,
  existing: Record<string, unknown> | null
) {
  if (!existing) return patch;

  const next = { ...patch };
  if (!next.cvUrl || next.cvUrl === "") delete next.cvUrl;
  if (!next.profileImage || next.profileImage === "") delete next.profileImage;

  return next;
}

/** GET all users, or ?userId=… for a single profile (no duplicates). */
export async function GET(req: Request) {
  try {
    await connectDB();

    const userId = new URL(req.url).searchParams.get("userId");

    if (userId) {
      const user = await User.findOne({ userId }).lean();
      if (!user) {
        return NextResponse.json({ error: "User not found" }, { status: 404 });
      }
      return NextResponse.json(user);
    }

    const users = await User.find().lean();
    return NextResponse.json(users);
  } catch {
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

/**
 * Upsert profile by userId: update if exists, create if not.
 * Preserves cvUrl, profileImage when the client sends empty strings on update.
 */
export async function POST(req: Request) {
  try {
    await connectDB();

    const body = (await req.json()) as Record<string, unknown>;
    const userId = body.userId;

    if (!userId || typeof userId !== "string") {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const existing = await User.findOne({ userId }).lean();
    let patch = pickProfileBody(body);

    if (Array.isArray(patch.skills)) {
      patch = {
        ...patch,
        skills: patch.skills.filter((s) => typeof s === "string" && s.length > 0),
      };
    }

    // ✅ NEW: Auto-extract skills from cvText or resumeText
    if (typeof patch.cvText === "string" && patch.cvText.length > 0) {
      const extracted = extractSkills(patch.cvText);
      if (extracted.length > 0) {
        patch.extractedSkills = extracted;
        patch.resumeText = patch.cvText;
      }
    } else if (typeof patch.resumeText === "string" && patch.resumeText.length > 0) {
      const extracted = extractSkills(patch.resumeText);
      if (extracted.length > 0) {
        patch.extractedSkills = extracted;
      }
    }

    if (patch.certificateUrls !== undefined) {
      const urls = patch.certificateUrls;
      if (!Array.isArray(urls)) {
        return NextResponse.json(
          { error: "certificateUrls must be an array of URLs" },
          { status: 400 }
        );
      }
      patch = {
        ...patch,
        certificateUrls: urls.filter((u) => typeof u === "string" && u.length > 0),
      };
    }

    patch = stripEmptyAssetFields(patch, existing);

    const updated = await User.findOneAndUpdate(
      { userId },
      { $set: patch },
      { upsert: true, new: true, runValidators: true }
    ).lean();

    if (!updated) {
      return NextResponse.json({ error: "Failed to save profile" }, { status: 500 });
    }

    return NextResponse.json(updated, { status: existing ? 200 : 201 });
  } catch (err) {
    console.error("POST /api/users:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectDB();
    const userId = new URL(req.url).searchParams.get("userId");

    if (!userId) {
      return NextResponse.json({ error: "userId is required" }, { status: 400 });
    }

    const deleted = await User.findOneAndDelete({ userId }).lean();
    if (!deleted) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await Promise.all([
      Application.deleteMany({ userId }),
      SavedJob.deleteMany({ userId }),
    ]);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("DELETE /api/users:", err);
    return NextResponse.json({ error: "Failed" }, { status: 500 });
  }
}
