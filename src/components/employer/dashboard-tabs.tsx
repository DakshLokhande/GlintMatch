'use client';

import type { Job, Application, User } from "@/lib/mock-data";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ApplicantList } from "@/components/employer/applicant-list";
import { Badge } from "@/components/ui/badge";

interface DashboardTabsProps {
    jobs: Job[];
    applications: Application[];
    users: User[];
    /** Controlled tab (employer dashboard). Omit for default behavior. */
    tabValue?: string;
    onTabChange?: (value: string) => void;
}

export function DashboardTabs({ jobs, applications, users, tabValue, onTabChange }: DashboardTabsProps) {
    if (!jobs.length) {
        return (
            <div className="text-center py-12 border rounded-lg bg-card">
                <h2 className="text-2xl font-semibold">No Jobs Posted</h2>
                <p className="text-muted-foreground mt-2">You haven't posted any jobs yet. Create a job to start attracting candidates.</p>
            </div>
        );
    }

    const applicationsByJobId = applications.reduce((acc, app) => {
        (acc[app.jobId] = acc[app.jobId] || []).push(app);
        return acc;
    }, {} as Record<string, Application[]>);

    const controlled =
        typeof tabValue === "string" && typeof onTabChange === "function";

    return (
        <Tabs
            className="w-full"
            {...(controlled
                ? { value: tabValue, onValueChange: onTabChange }
                : { defaultValue: jobs[0].id })}
        >
            <TabsList className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-3 h-auto">
                {jobs.map(job => {
                    const applicantCount = applicationsByJobId[job.id]?.length || 0;
                    return (
                        <TabsTrigger key={job.id} value={job.id} className="relative justify-between gap-2 h-auto py-3">
                            <span className="truncate text-left">{job.title}</span>
                            <Badge variant={applicantCount > 0 ? "default" : "secondary"}>{applicantCount}</Badge>
                        </TabsTrigger>
                    )
                })}
            </TabsList>
            {jobs.map(job => (
                <TabsContent key={job.id} value={job.id} className="mt-4">
                    <ApplicantList 
                        applications={applicationsByJobId[job.id] || []}
                        users={users}
                    />
                </TabsContent>
            ))}
        </Tabs>
    );
}
