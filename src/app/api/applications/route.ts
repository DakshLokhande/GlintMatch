import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Application from "@/models/Application";
import User from "@/models/User";
import Job from "@/models/Job";

// 👉 APPLY
export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const { userId, jobId } = body;

    if (!userId || !jobId) {
      return NextResponse.json(
        { error: "Missing userId or jobId" },
        { status: 400 }
      );
    }

    const applicant = await User.findOne({ userId }).lean();
    if (!applicant) {
      return NextResponse.json({ error: "Unknown user profile" }, { status: 400 });
    }

    const jobDoc = await Job.findById(jobId).lean();
    if (!jobDoc) {
      return NextResponse.json({ error: "Unknown job" }, { status: 400 });
    }

    const existing = await Application.findOne({ userId, jobId });

    if (existing) {
      return NextResponse.json(
        { message: "Already applied" },
        { status: 200 }
      );
    }

    // ✅ FIX 4 — APPLICATION API (KEEP IT CLEAN)
    const application = await Application.create({
      userId: String(userId),
      jobId: String(jobId),
    });

    return NextResponse.json(application, { status: 201 });
  } catch (error) {
    console.error("Apply Error:", error);
    return NextResponse.json(
      { error: "Failed to apply" },
      { status: 500 }
    );
  }
}

// 👉 GET applications — optional ?employerId=… limits to that employer's jobs
export async function GET(req: Request) {
  try {
    await connectDB();

    const employerId = new URL(req.url).searchParams.get("employerId");
    const userId = new URL(req.url).searchParams.get("userId");
    const jobId = new URL(req.url).searchParams.get("jobId");

    let applications = await Application.find().lean();

    if (employerId) {
      const jobs = await Job.find({ employerId }).select("_id").lean();
      const allowed = new Set(jobs.map((j) => String(j._id)));
      applications = applications.filter((a) => allowed.has(String(a.jobId)));
    }

    if (userId) {
      applications = applications.filter((a) => a.userId === userId);
    }

    if (jobId) {
      applications = applications.filter((a) => String(a.jobId) === jobId);
    }

    const enriched = await Promise.all(
      applications.map(async (app) => {
        const user = await User.findOne({ userId: app.userId }).lean();
        const job = await Job.findById(app.jobId).lean();

        let normalizedStatus = app.status;
        if (normalizedStatus === "applied") normalizedStatus = "pending";

        // ✅ GENERATE MOCK MATCH SCORE based on available data
        let matchScore = 50; // default
        if (user && job) {
          // Calculate skill overlap
          const userSkills = Array.isArray(user.skills) ? user.skills.map(s => String(s).toLowerCase()) : [];
          const jobRequirements = Array.isArray(job.requirements) ? job.requirements.map(r => String(r).toLowerCase()) : [];
          const skillMatches = userSkills.filter(skill => 
            jobRequirements.some(req => req.includes(skill) || skill.includes(req))
          ).length;
          
          // Calculate match percentage (0-80 base)
          const skillMatchPercent = jobRequirements.length > 0 
            ? (skillMatches / jobRequirements.length) * 80 
            : 40;
          
          // Add random variance (+/- 10%)
          const variance = Math.random() * 20 - 10;
          matchScore = Math.min(95, Math.max(20, Math.round(skillMatchPercent + variance + 10)));
        }

        return {
          ...app,
          userId: String(app.userId),
          jobId: String(app.jobId),
          status: normalizedStatus,
          matchScore, // ✅ Added
          user,
          job,
        };
      })
    );

    return NextResponse.json(enriched);
  } catch (error) {
    console.error("Fetch Applications Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch applications" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const { applicationId, status } = body;

    if (!applicationId || !status) {
      return NextResponse.json(
        { error: "applicationId and status are required" },
        { status: 400 }
      );
    }

    if (!["pending", "accepted", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid status" },
        { status: 400 }
      );
    }

    const application = await Application.findById(applicationId);
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 404 });
    }

    application.status = status;
    await application.save();

    return NextResponse.json(application);
  } catch (error) {
    console.error("Update Application Error:", error);
    return NextResponse.json({ error: "Failed to update application" }, { status: 500 });
  }
}