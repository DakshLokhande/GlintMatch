import Link from "next/link";
import { cookies } from "next/headers";
import { getInternalApiBase } from "@/lib/server-fetch-base";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface SelectedApplicant {
  applicationId: string;
  jobId: string;
  jobTitle: string;
  userId: string;
  userName: string;
  userSkills: string[];
  cvUrl: string;
}

export default async function SelectedApplicantsPage() {
  const cookieStore = await cookies();
  const employerId = cookieStore.get("gm_employerId")?.value;

  if (!employerId) {
    return (
      <div className="container mx-auto py-20 text-center">
        <h1 className="text-2xl font-bold">Employer login required</h1>
      </div>
    );
  }

  const base = await getInternalApiBase();
  const appsRes = await fetch(`${base}/api/applications?employerId=${encodeURIComponent(employerId)}`, {
    cache: "no-store",
  });
  const applications = await appsRes.json();

  const selected = (Array.isArray(applications) ? applications : [])
    .filter((app: any) => app.status === "accepted")
    .map((app: any) => ({
      applicationId: app._id,
      jobId: app.job?._id ?? app.jobId,
      jobTitle: app.job?.title ?? "Untitled",
      userId: app.user?.userId ?? app.userId,
      userName: app.user?.name ?? "Applicant",
      userSkills: Array.isArray(app.user?.skills) ? app.user.skills : [],
      cvUrl: app.user?.cvUrl ?? "",
    }));

  if (selected.length === 0) {
    return (
      <div className="container mx-auto py-20">
        <Card className="text-center p-8">
          <CardHeader>
            <CardTitle>No selected applicants yet</CardTitle>
            <CardDescription>Accept applications from your dashboard to enable chat.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const groupedByJob = selected.reduce((acc: Record<string, SelectedApplicant[]>, applicant) => {
    acc[applicant.jobTitle] = acc[applicant.jobTitle] || [];
    acc[applicant.jobTitle].push(applicant);
    return acc;
  }, {} as Record<string, SelectedApplicant[]>);

  return (
    <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold mb-6">Selected Applicants</h1>
      <div className="space-y-6">
        {Object.entries(groupedByJob).map(([jobTitle, applicants]) => (
          <Card key={jobTitle} className="rounded-xl shadow-md border border-slate-300/50 dark:border-slate-700">
            <CardHeader>
              <CardTitle>{jobTitle}</CardTitle>
              <CardDescription>{applicants.length} accepted candidate(s)</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              {applicants.map((app) => (
                <div key={app.applicationId} className="p-5 rounded-lg bg-primary/10 dark:bg-primary/20 border-2 border-primary/40 hover:border-primary hover:shadow-lg transition-all">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex-1 w-full">
                      <p className="text-lg font-bold text-foreground">{app.userName}</p>
                      {app.userSkills.length ? (
                        <p className="text-sm text-foreground/80 mt-1">
                          <span className="font-semibold">Skills:</span> {app.userSkills.join(", ")}
                        </p>
                      ) : null}
                    </div>
                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {app.cvUrl ? (
                        <Button variant="outline" size="sm" className="border-primary text-primary hover:bg-primary/10" asChild>
                          <a target="_blank" rel="noreferrer" href={app.cvUrl}>View CV</a>
                        </Button>
                      ) : null}
                      <Button size="sm" className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold" asChild>
                        <Link href={`/chat?jobId=${encodeURIComponent(app.jobId as string)}&userId=${encodeURIComponent(app.userId)}&receiverId=${encodeURIComponent(employerId)}`}>
                          Chat
                        </Link>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
