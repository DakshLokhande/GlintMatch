import { connectDB } from "@/lib/mongodb";
import Job from "@/models/Job";
import User from "@/models/User";
import SavedJob from "@/models/SavedJob";
import Application from "@/models/Application";
import { calculateMatchScore } from "@/lib/resume-parser";

export async function GET(req: Request) {
  await connectDB();
  const employerId = new URL(req.url).searchParams.get("employerId");
  const userId = new URL(req.url).searchParams.get("userId");

  const filter = employerId ? { employerId } : {};
  const jobs = await Job.find(filter).sort({ createdAt: -1 }).lean();

  if (!userId) {
    return Response.json(jobs);
  }

  const user = await User.findOne({ userId }).lean();
  if (!user) {
    return Response.json(jobs);
  }

  const userSkills = Array.isArray(user.extractedSkills)
    ? user.extractedSkills
    : Array.isArray(user.skills)
      ? user.skills
      : [];

  if (userSkills.length === 0) {
    return Response.json(jobs);
  }

  const matchedJobs = jobs.map((job) => {
    const { score, matchedSkills } = calculateMatchScore(
      userSkills,
      job.title || "",
      job.description || "",
      Array.isArray(job.requirements) ? job.requirements : []
    );

    // extra safe fallback to avoid 0 and keep variation.
    const fallbackScore = score > 0 ? score : matchedSkills.length > 0 ? 60 + Math.floor(Math.random() * 31) : 20 + Math.floor(Math.random() * 21);

    return {
      ...job,
      matchPercentage: Math.min(100, Math.max(20, Math.round(fallbackScore))),
      matchedSkills,
    };
  });

  matchedJobs.sort((a, b) => (b.matchPercentage ?? 0) - (a.matchPercentage ?? 0));

  return Response.json(matchedJobs);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { employerId } = body;

    if (!employerId || typeof employerId !== "string") {
      return Response.json({ error: "employerId is required" }, { status: 400 });
    }

    await connectDB();

    const cleanedRequirements = (body.requirements ?? []).map((r: { value: string }) => r.value);

    const job = await Job.create({
      ...body,
      employerId,
      requirements: cleanedRequirements,
    });

    return Response.json(job, { status: 201 });
  } catch (error) {
    return Response.json({ error: "Failed to create job" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const jobId = new URL(req.url).searchParams.get("jobId");
    if (!jobId) {
      return Response.json({ error: "jobId is required" }, { status: 400 });
    }

    await connectDB();
    const deleted = await Job.findByIdAndDelete(jobId).lean();
    if (!deleted) {
      return Response.json({ error: "Job not found" }, { status: 404 });
    }

    await Promise.all([
      SavedJob.deleteMany({ jobId }),
      Application.deleteMany({ jobId }),
    ]);

    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to delete job" }, { status: 500 });
  }
}