import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Building, Briefcase, FileText, CheckCircle } from "lucide-react";
import { getInternalApiBase } from "@/lib/server-fetch-base";
import AdminDashboardAnalytics from "@/components/admin-dashboard-analytics";

function buildRecentItems<T extends { createdAt?: string }>(items: T[], limit = 5) {
  return [...items]
    .filter((item) => item.createdAt)
    .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
    .slice(0, limit);
}

function buildTimeSeries(items: any[], dateKey: string, days = 7) {
  const now = new Date();
  const dayKeys = Array.from({ length: days }, (_, index) => {
    const date = new Date(now);
    date.setDate(now.getDate() - (days - 1 - index));
    return date.toISOString().slice(0, 10);
  });

  const counts = new Map(dayKeys.map((key) => [key, 0]));

  items.forEach((item) => {
    const rawDate = item?.[dateKey];
    if (!rawDate) return;
    const key = new Date(rawDate).toISOString().slice(0, 10);
    if (counts.has(key)) {
      counts.set(key, counts.get(key)! + 1);
    }
  });

  return dayKeys.map((key) => ({
    label: new Date(key).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    date: key,
    count: counts.get(key) ?? 0,
  }));
}

function getMaxCountByKey<T>(items: T[], keyFn: (item: T) => string) {
  const counts = new Map<string, number>();
  items.forEach((item) => {
    const key = keyFn(item);
    if (!key) return;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  });
  return Array.from(counts.entries()).reduce(
    (best, current) => (current[1] > best[1] ? current : best),
    ["", 0] as [string, number]
  );
}

async function getStats() {
  const base = await getInternalApiBase();

  const [usersRes, employersRes, jobsRes, applicationsRes, reportsRes] =
    await Promise.all([
      fetch(`${base}/api/users`, { cache: "no-store" }),
      fetch(`${base}/api/employers`, { cache: "no-store" }),
      fetch(`${base}/api/jobs`, { cache: "no-store" }),
      fetch(`${base}/api/applications`, { cache: "no-store" }),
      fetch(`${base}/api/reports`, { cache: "no-store" }),
    ]);

  const users = await usersRes.json();
  const employers = await employersRes.json();
  const jobs = await jobsRes.json();
  const applications = await applicationsRes.json();
  const reports = await reportsRes.json();

  const totalUsers = Array.isArray(users) ? users.length : 0;
  const totalEmployers = Array.isArray(employers) ? employers.length : 0;
  const totalJobs = Array.isArray(jobs) ? jobs.length : 0;
  const totalApplications = Array.isArray(applications) ? applications.length : 0;
  const approvedApplications = Array.isArray(applications)
    ? applications.filter((app: any) => app.status === "accepted").length
    : 0;

  const recentUsers = Array.isArray(users)
    ? buildRecentItems(users as any[], 5).map((user: any) => ({
        id: user.userId ?? user._id,
        name: user.name ?? "Unnamed",
        email: user.email ?? "no-email@example.com",
        createdAt: user.createdAt,
      }))
    : [];

  const recentJobs = Array.isArray(jobs)
    ? buildRecentItems(jobs as any[], 5).map((job: any) => ({
        id: String(job._id),
        title: job.title,
        company: job.company,
        createdAt: job.createdAt,
      }))
    : [];

  const applicationsOverTime = Array.isArray(applications)
    ? buildTimeSeries(applications, "createdAt", 7)
    : [];

  const jobsOverTime = Array.isArray(jobs)
    ? buildTimeSeries(jobs, "createdAt", 7)
    : [];

  const jobsById = new Map<string, any>(
    Array.isArray(jobs)
      ? jobs.map((job: any) => [String(job._id), job])
      : []
  );

  const mostAppliedJobEntry = Array.isArray(applications)
    ? getMaxCountByKey(applications as any[], (app: any) => {
        const job = jobsById.get(String(app.jobId));
        return job?.title ?? "Unknown Job";
      })
    : ["None", 0];

  const employerById = new Map<string, any>(
    Array.isArray(employers)
      ? employers.map((employer: any) => [employer.employerId, employer])
      : []
  );

  const mostActiveEmployerEntry = Array.isArray(jobs)
    ? getMaxCountByKey(jobs as any[], (job: any) => {
        const employer = employerById.get(job.employerId);
        return employer?.companyName || employer?.name || job.employerId || "Unknown Employer";
      })
    : ["None", 0];

  const mostCommonCategoryEntry = Array.isArray(jobs)
    ? getMaxCountByKey(jobs as any[], (job: any) => job.industry || job.type || "Other")
    : ["None", 0];

  const totalReportedUsers = Array.isArray(reports)
    ? reports.filter((report: any) => report.reportedType === "user").length
    : 0;
  const totalReportedEmployers = Array.isArray(reports)
    ? reports.filter((report: any) => report.reportedType === "employer").length
    : 0;
  const totalReportedJobs = Array.isArray(reports)
    ? reports.filter((report: any) => report.reportedType === "job").length
    : 0;

  return {
    totalUsers,
    totalEmployers,
    totalJobs,
    totalApplications,
    approvedApplications,
    recentUsers,
    recentJobs,
    applicationsOverTime,
    jobsOverTime,
    insights: {
      mostAppliedJob: {
        label: mostAppliedJobEntry[0],
        value: mostAppliedJobEntry[1],
      },
      mostActiveEmployer: {
        label: mostActiveEmployerEntry[0],
        value: mostActiveEmployerEntry[1],
      },
      mostCommonCategory: {
        label: mostCommonCategoryEntry[0],
        value: mostCommonCategoryEntry[1],
      },
    },
    reportSummary: {
      reportedUsers: totalReportedUsers,
      reportedEmployers: totalReportedEmployers,
      reportedJobs: totalReportedJobs,
    },
  };
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-16 md:py-24">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalUsers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employers</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalEmployers}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Jobs</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalJobs}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalApplications}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Applications</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.approvedApplications}</div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-10">
        <AdminDashboardAnalytics
          applicationsOverTime={stats.applicationsOverTime}
          jobsOverTime={stats.jobsOverTime}
          recentUsers={stats.recentUsers}
          recentJobs={stats.recentJobs}
          insights={stats.insights}
          reportSummary={stats.reportSummary}
        />
      </div>
    </div>
  );
}