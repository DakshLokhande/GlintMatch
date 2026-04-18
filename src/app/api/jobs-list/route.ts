import { connectDB } from "@/lib/mongodb";
import Job from "@/models/Job";
import User from "@/models/User";
import { calculateMatchScore } from "@/lib/resume-parser";

/**
 * GET /api/jobs-list
 * 
 * Query params:
 * - userId: Get jobs matched to this user's skills (optional)
 * 
 * Returns jobs with optional match scoring:
 * - If userId provided: includes matchScore and matchedSkills for each job
 * - Without userId: returns all jobs (same as /api/jobs)
 */
export async function GET(req: Request) {
  try {
    await connectDB();

    const url = new URL(req.url);
    const userId = url.searchParams.get("userId");

    // Fetch all jobs
    const jobs = await Job.find().lean();

    // If no userId, return all jobs as-is
    if (!userId) {
      return Response.json(jobs);
    }

    // ✅ NEW: Fetch user's extracted skills
    const user = await User.findOne({ userId }).lean();
    
    if (!user) {
      // User not found, return all jobs without matching
      return Response.json(jobs);
    }

    const userSkills = Array.isArray(user.extractedSkills) 
      ? user.extractedSkills 
      : (Array.isArray(user.skills) ? user.skills : []);

    if (userSkills.length === 0) {
      // No skills to match, return all jobs
      return Response.json(jobs);
    }

    // ✅ NEW: Calculate match score for each job
    const jobsWithMatching = jobs.map((job: any) => {
      const { score, matchedSkills } = calculateMatchScore(
        userSkills,
        job.title || "",
        job.description || "",
        Array.isArray(job.requirements) ? job.requirements : []
      );

      return {
        ...job,
        matchScore: score,
        matchedSkills: matchedSkills,
      };
    });

    // Sort by match score descending
    jobsWithMatching.sort((a: any, b: any) => b.matchScore - a.matchScore);

    return Response.json(jobsWithMatching);
  } catch (error) {
    console.error("GET /api/jobs-list:", error);
    return Response.json({ error: "Failed to fetch jobs" }, { status: 500 });
  }
}
