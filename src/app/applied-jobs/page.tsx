import Link from "next/link";
import { cookies } from "next/headers";
import { getInternalApiBase } from "@/lib/server-fetch-base";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Briefcase } from "lucide-react";
import AppliedJobsTabs from "@/components/applied-jobs-tabs";

export default async function AppliedJobsPage() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("gm_userId")?.value;

  if (!userId) {
    return (
      <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-16 md:py-24 flex items-center justify-center">
        <h1 className="text-2xl font-bold">Please log in to see your applied jobs</h1>
      </div>
    );
  }

  const base = await getInternalApiBase();
  const appsRes = await fetch(`${base}/api/applications?userId=${encodeURIComponent(userId)}`, { cache: "no-store" });
  const applications = await appsRes.json();

  if (!Array.isArray(applications) || applications.length === 0) {
    return (
      <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-16 md:py-24 flex items-center justify-center">
        <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 md:p-12 text-center max-w-md space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center">
            <Briefcase className="w-8 h-8 text-purple-400" />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">No applications yet</h2>
          <p className="text-gray-400 text-sm">Start exploring and applying to jobs to see them here.</p>
          <Button asChild className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg mt-4">
            <Link href="/">Discover Jobs</Link>
          </Button>
        </div>
      </div>
    );
  }

  const jobsRes = await fetch(`${base}/api/jobs`, { cache: "no-store" });
  const jobs = await jobsRes.json();

  const byJobId = new Map<string, any>();
  for (const job of Array.isArray(jobs) ? jobs : []) {
    if (job._id) byJobId.set(String(job._id), job);
  }

  const items = applications.map((app: any) => {
    const job = byJobId.get(String(app.jobId));
    return {
      ...app,
      job,
    };
  });

  const pending = items.filter((app: any) => String(app.status || 'pending').toLowerCase() === 'pending');
  const accepted = items.filter((app: any) => String(app.status || '').toLowerCase() === 'accepted');
  const rejected = items.filter((app: any) => String(app.status || '').toLowerCase() === 'rejected');

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
      <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight mb-8 md:mb-10">Your Applications</h1>
      <AppliedJobsTabs
        pending={pending}
        accepted={accepted}
        rejected={rejected}
        userId={userId}
      />
    </div>
  );
}
