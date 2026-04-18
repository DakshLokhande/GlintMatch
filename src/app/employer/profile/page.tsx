import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getInternalApiBase } from "@/lib/server-fetch-base";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { LogOut, Edit3 } from "lucide-react";

export default async function EmployerProfilePage() {
  const cookieStore = await cookies();
  const role = cookieStore.get("gm_role")?.value;
  const employerId = cookieStore.get("gm_employerId")?.value;

  if (!employerId || role !== "employer") {
    redirect("/");
  }

  const base = await getInternalApiBase();
  const res = await fetch(`${base}/api/employers?employerId=${encodeURIComponent(employerId)}`, { cache: "no-store" });
  
  if (!res.ok) {
    redirect("/employer/profile-setup");
  }

  const employer = await res.json();
  if (!employer.profileComplete) {
    redirect("/employer/profile-setup");
  }

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
      <div className="flex flex-col sm:flex-row sm:items-start gap-8 mb-12 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 md:p-8">
        {employer.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={employer.profileImage}
            alt=""
            className="w-32 h-32 rounded-xl object-cover border-4 border-purple-500/50 shadow-lg"
          />
        ) : (
          <div className="w-32 h-32 rounded-xl bg-gray-800/50 border-4 border-purple-500/20" />
        )}
        <div className="flex-1 space-y-3">
          <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight">{employer.companyName || "Company Name"}</h1>
          {employer.recruiterName ? (
            <p className="text-gray-300 font-medium">Recruiter: {employer.recruiterName}</p>
          ) : null}
          {employer.email ? <p className="text-gray-400">{employer.email}</p> : null}
          {employer.location ? (
            <p className="text-gray-400">📍 {employer.location}</p>
          ) : null}
          <div className="flex gap-3 mt-4 pt-3 border-t border-white/5">
            <Button asChild className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-200">
              <Link href="/employer/profile-setup"><Edit3 className="mr-2 h-4 w-4" />Edit Profile</Link>
            </Button>
            <form action="/api/logout" method="POST">
              <Button 
                type="submit"
                className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 rounded-lg transition-all duration-200"
              >
                <LogOut className="mr-2 h-4 w-4" />Logout
              </Button>
            </form>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card className="rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200">
          <CardHeader className="border-b border-white/5">
            <CardTitle className="text-lg font-semibold">Company Info</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2 pt-4">
            {employer.industry ? (
              <p><span className="text-gray-400">Industry:</span> <span className="text-white font-medium">{employer.industry}</span></p>
            ) : null}
            {employer.companySize ? (
              <p><span className="text-gray-400">Size:</span> <span className="text-white font-medium">{employer.companySize}</span></p>
            ) : null}
            {employer.website ? (
              <p>
                <span className="text-gray-400">Website: </span>
                <a href={employer.website} className="text-purple-400 hover:text-purple-300 underline break-all transition-colors" target="_blank" rel="noopener noreferrer">
                  {employer.website}
                </a>
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200 md:col-span-2 lg:col-span-2">
          <CardHeader className="border-b border-white/5">
            <CardTitle className="text-lg font-semibold">Company Description</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2 pt-4 text-gray-300 whitespace-pre-wrap">
            {employer.companyDescription ? (
              employer.companyDescription
            ) : (
              <span className="text-gray-500">—</span>
            )}
          </CardContent>
        </Card>

        <Card className="rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200 md:col-span-2 lg:col-span-3">
          <CardHeader className="border-b border-white/5">
            <CardTitle className="text-lg font-semibold">Actively Hiring For</CardTitle>
          </CardHeader>
          <CardContent className="text-sm space-y-2 pt-4">
            {employer.hiringRoles && employer.hiringRoles.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {employer.hiringRoles.map((role: string) => (
                  <span key={role} className="inline-block bg-purple-500/30 text-purple-200 px-3 py-1 rounded-full text-xs font-medium border border-purple-400/50">
                    {role}
                  </span>
                ))}
              </div>
            ) : (
              <span className="text-gray-500">—</span>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
