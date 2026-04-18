"use client";

import { useEffect, useMemo, useState } from "react";
import type { Job, Application, User } from "@/lib/mock-data";
import { DashboardTabs } from "@/components/employer/dashboard-tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ShieldCheck } from "lucide-react";

type PostedJobRow = {
  id: string;
  title: string;
  company?: string;
  location?: string;
  salaryRange?: string;
  type?: string;
};

interface EmployerDashboardShellProps {
  tabJobs: Job[];
  applications: Application[];
  users: User[];
  postedSummaries: PostedJobRow[];
}

export function EmployerDashboardShell({
  tabJobs,
  applications,
  users,
  postedSummaries,
}: EmployerDashboardShellProps) {
  const [activeTab, setActiveTab] = useState(tabJobs[0]?.id ?? "");

  const countByJob = useMemo(() => {
    const m: Record<string, number> = {};
    for (const a of applications) {
      m[a.jobId] = (m[a.jobId] ?? 0) + 1;
    }
    return m;
  }, [applications]);

  useEffect(() => {
    if (!tabJobs.length) return;
    if (!activeTab || !tabJobs.some((j) => j.id === activeTab)) {
      setActiveTab(tabJobs[0].id);
    }
  }, [tabJobs, activeTab]);

  if (!postedSummaries.length) {
    return (
      <Card className="mt-8 text-center py-20">
        <CardHeader>
          <CardTitle>No Jobs Posted Yet</CardTitle>
          <CardDescription>
            Post a job to appear here and collect applicants.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <>
      <section className="mb-8">
        <h2 className="text-xl font-semibold mb-4">Posted Jobs</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {postedSummaries.map((job) => (
            <Card key={job.id} className="flex flex-col">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg leading-tight">{job.title}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  {[job.company, job.location].filter(Boolean).join(" · ")}
                </p>
                {job.salaryRange ? (
                  <p className="text-sm text-muted-foreground">{job.salaryRange}</p>
                ) : null}
                {job.type ? <p className="text-xs text-muted-foreground">{job.type}</p> : null}
              </CardHeader>
              <CardContent className="mt-auto pt-0">
                <p className="text-sm font-medium mb-3">
                  {countByJob[job.id] ?? 0} applicant{(countByJob[job.id] ?? 0) === 1 ? "" : "s"}
                </p>
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => {
                    setActiveTab(job.id);
                    document
                      .getElementById("employer-applicants")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                >
                  View Applicants
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <Alert className="mb-8 bg-secondary">
        <ShieldCheck className="h-4 w-4" />
        <AlertTitle className="font-headline">Applications Overview</AlertTitle>
        <AlertDescription>
          Select a job below to review applicants and CVs.
        </AlertDescription>
      </Alert>

      <div id="employer-applicants">
        <DashboardTabs
          jobs={tabJobs}
          applications={applications}
          users={users}
          tabValue={activeTab}
          onTabChange={setActiveTab}
        />
      </div>
    </>
  );
}
