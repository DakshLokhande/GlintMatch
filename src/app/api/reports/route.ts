import { connectDB } from "@/lib/mongodb";
import Report from "@/models/Report";
import User from "@/models/User";
import Employer from "@/models/Employer";
import Job from "@/models/Job";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

async function loadReportedInfo(reports: Array<{ reportedType: string; reportedId: string }>) {
  const userIds = [...new Set(reports.filter((r) => r.reportedType === "user").map((r) => r.reportedId))];
  const employerIds = [...new Set(reports.filter((r) => r.reportedType === "employer").map((r) => r.reportedId))];
  const jobIds = [...new Set(reports.filter((r) => r.reportedType === "job").map((r) => r.reportedId))];

  const [users, employers, jobs] = await Promise.all([
    userIds.length ? User.find({ userId: { $in: userIds } }).lean() : [],
    employerIds.length ? Employer.find({ employerId: { $in: employerIds } }).lean() : [],
    jobIds.length ? Job.find({ _id: { $in: jobIds } }).lean() : [],
  ]);

  const userMap = new Map(users.map((user) => [user.userId, user]));
  const employerMap = new Map(employers.map((employer) => [employer.employerId, employer]));
  const jobMap = new Map(jobs.map((job) => [String(job._id), job]));

  return reports.map((report) => {
    let reportedInfo: Record<string, unknown> | null = null;

    if (report.reportedType === "user") {
      const user = userMap.get(report.reportedId);
      reportedInfo = user
        ? {
            userId: user.userId,
            name: user.name || "User",
            email: user.email,
            headline: user.headline,
            college: user.college,
            degree: user.degree,
            year: user.year,
            skills: user.skills,
            experience: user.experience,
            achievements: user.achievements,
            profileImage: user.profileImage,
            certificateUrls: user.certificateUrls,
            github: user.github,
            linkedin: user.linkedin,
            portfolio: user.portfolio,
            industry: user.industry,
            cvUrl: user.cvUrl,
            cvText: user.cvText,
            radius: user.radius,
            profileComplete: user.profileComplete,
            extractedSkills: user.extractedSkills,
            createdAt: user.createdAt,
          }
        : null;
    }

    if (report.reportedType === "employer") {
      const employer = employerMap.get(report.reportedId);
      reportedInfo = employer
        ? {
            companyName: employer.companyName || employer.name,
            email: employer.email,
            industry: employer.industry,
          }
        : null;
    }

    if (report.reportedType === "job") {
      const job = jobMap.get(report.reportedId);
      reportedInfo = job
        ? {
            title: job.title,
            company: job.company,
            location: job.location,
          }
        : null;
    }

    return {
      ...report,
      reportedInfo,
    };
  });
}

export async function GET(req: Request) {
  try {
    await connectDB();

    const reports = await Report.find().sort({ createdAt: -1 }).lean();
    const reportsWithInfo = await loadReportedInfo(reports);
    return NextResponse.json(reportsWithInfo);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to fetch reports" }, { status: 500 });
  }
}
export async function DELETE(req: Request) {
  try {
    await connectDB();
    const url = new URL(req.url);
    const reportId = url.searchParams.get("reportId");
    const reportedId = url.searchParams.get("reportedId");
    const reportedType = url.searchParams.get("reportedType");

    if (reportId) {
      const deleted = await Report.findByIdAndDelete(reportId);
      if (!deleted) {
        return NextResponse.json({ error: "Report not found" }, { status: 404 });
      }
      return NextResponse.json({ success: true });
    }

    if (!reportedId || !reportedType) {
      return NextResponse.json({ error: "reportId or reportedId+reportedType is required" }, { status: 400 });
    }

    await Report.deleteMany({ reportedId, reportedType });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to delete reports" }, { status: 500 });
  }
}
export async function POST(req: Request) {
  try {
    await connectDB();

    const cookieStore = await cookies();
    const userId = cookieStore.get("gm_userId")?.value;
    const employerId = cookieStore.get("gm_employerId")?.value;
    const role = cookieStore.get("gm_role")?.value;

    if (!((userId && role === "user") || (employerId && role === "employer"))) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { reportedType, reportedId, reasons, description } = body;

    if (!reportedType || !reportedId || !reasons || !Array.isArray(reasons) || reasons.length === 0) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const report = await Report.create({
      reportedBy: userId || employerId,
      reportedByType: userId ? "user" : "employer",
      reportedType,
      reportedId,
      reasons,
      description,
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create report" }, { status: 500 });
  }
}