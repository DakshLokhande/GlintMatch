import { EmployerDashboardShell } from "@/components/employer/employer-dashboard-shell";
import { Briefcase } from "lucide-react";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getInternalApiBase } from "@/lib/server-fetch-base";
import type { Job as MockJob } from "@/lib/mock-data";

async function getEmployerProfile(employerId: string) {
  try {
    const base = await getInternalApiBase();
    const res = await fetch(
      `${base}/api/employers?employerId=${encodeURIComponent(employerId)}`,
      { cache: "no-store" }
    );
    const data = await res.json();
    return data;
  } catch {
    return null;
  }
}

async function getApplications(employerId: string) {
  try {
    const base = await getInternalApiBase();
    const res = await fetch(
      `${base}/api/applications?employerId=${encodeURIComponent(employerId)}`,
      { cache: "no-store" }
    );
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

async function getPostedJobs(employerId: string) {
  try {
    const base = await getInternalApiBase();
    const res = await fetch(
      `${base}/api/jobs?employerId=${encodeURIComponent(employerId)}`,
      { cache: "no-store" }
    );
    const data = await res.json();
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function mapApplicationsForDashboard(raw: any[]) {
  return raw.map((a) => {
    const normalizedStatus =
      a.status === "accepted" ? "Accepted" : a.status === "rejected" ? "Rejected" : "Pending";

    return {
      id: String(a._id ?? ""),
      userId: String(a.userId ?? ""),
      jobId: String(a.jobId ?? a.job?._id ?? ""),
      dateApplied: a.createdAt
        ? new Date(a.createdAt).toISOString().slice(0, 10)
        : "",
      matchScore: typeof a.matchScore === "number" ? a.matchScore : 0,
      status: normalizedStatus,
      statusRaw: a.status,
      keywordsMatched: Array.isArray(a.keywordsMatched) ? a.keywordsMatched : [],
      cvUrl: a.user?.cvUrl ?? "",
    };
  });
}

function buildUsersForDashboard(raw: any[]) {
  const byUserId = new Map<string, any>();
  for (const a of raw) {
    const u = a.user;
    if (!u) continue;
    const id = String(u.userId ?? "");
    if (!id) continue;
    if (byUserId.has(id)) continue;
    byUserId.set(id, {
      id,
      name: u.name ?? "Applicant",
      email: u.email ?? "",
      avatar: u.profileImage || u.avatar || "https://placehold.co/100x100.png",
      badgeIds: Array.isArray(u.badgeIds) ? u.badgeIds : [],
      cvUrl: u.cvUrl ?? "",
      headline: u.headline ?? "",
      college: u.college ?? "",
      degree: u.degree ?? "",
    });
  }
  return Array.from(byUserId.values());
}

function toTabJobs(postedJobs: any[], applications: any[] = []): MockJob[] {
  // Build a map of job id to applications count and average match score
  const jobStats = new Map<string, { count: number; avgScore: number }>();
  for (const app of applications) {
    const jobId = String(app.jobId);
    if (!jobStats.has(jobId)) {
      jobStats.set(jobId, { count: 0, avgScore: 0 });
    }
    const stats = jobStats.get(jobId)!;
    stats.count++;
    stats.avgScore = (stats.avgScore * (stats.count - 1) + (typeof app.matchScore === 'number' ? app.matchScore : 60)) / stats.count;
  }

  return postedJobs.map((job: any) => {
    const jobId = String(job._id);
    const stats = jobStats.get(jobId);
    const matchPercentage = stats?.count ? Math.round(stats.avgScore) : 65;
    
    return {
      ...job,
      id: jobId,
      employerId: job.employerId ?? "",
      title: job.title ?? "",
      company: job.company ?? "",
      location: job.location ?? "",
      workMode: job.workMode ?? "On-site",
      salaryRange: job.salaryRange ?? "",
      description: job.description ?? "",
      requirements: Array.isArray(job.requirements) ? job.requirements : [],
      type: job.type ?? "Full-time",
      industry: job.industry ?? "",
      images: job.image ? [job.image] : [],
      matchPercentage: matchPercentage,
    };
  }) as MockJob[];
}

export default async function EmployerDashboardPage() {
  const cookieStore = await cookies();
  const employerId = cookieStore.get("gm_employerId")?.value ?? "";

  if (employerId) {
    const employer = await getEmployerProfile(employerId);
    if (!employer?.profileComplete) {
      redirect("/employer/profile-setup");
    }
  }

  const [applications, postedJobs] = employerId
    ? await Promise.all([getApplications(employerId), getPostedJobs(employerId)])
    : [[], []];

  const tabJobs = toTabJobs(postedJobs, applications);
  const mappedApps = mapApplicationsForDashboard(applications);
  const users = buildUsersForDashboard(applications);

  const postedSummaries = postedJobs.map((job: any) => ({
    id: String(job._id),
    title: job.title ?? "Untitled",
    company: job.company,
    location: job.location,
    salaryRange: job.salaryRange,
    type: job.type,
  }));

  return (
    <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8 bg-background text-foreground">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Briefcase className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-headline font-bold">Employer Dashboard</h1>
        </div>
        <p className="text-muted-foreground max-w-2xl">
          Manage jobs and applicants
        </p>
      </div>

      {!employerId ? (
        <Card className="mt-8 text-center py-20">
          <CardHeader>
            <CardTitle>Session required</CardTitle>
            <CardDescription>Log in as an employer to view your dashboard.</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <EmployerDashboardShell
          tabJobs={tabJobs}
          applications={mappedApps}
          users={users}
          postedSummaries={postedSummaries}
        />
      )}
    </div>
  );
}