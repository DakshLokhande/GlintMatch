import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getInternalApiBase } from "@/lib/server-fetch-base";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default async function ProfilePage() {
  const cookieStore = await cookies();
  if (cookieStore.get("gm_role")?.value === "employer") {
    redirect("/employer/dashboard");
  }
  const userId = cookieStore.get("gm_userId")?.value;
  if (!userId) redirect("/welcome");

  const base = await getInternalApiBase();
  const res = await fetch(
    `${base}/api/users?userId=${encodeURIComponent(userId)}`,
    { cache: "no-store" }
  );
  if (!res.ok) redirect("/profile-setup");

  const user = await res.json();
  if (!user.profileComplete) redirect("/profile-setup");

  const certs: string[] = Array.isArray(user.certificateUrls)
    ? user.certificateUrls
    : [];
  const skills: string[] = Array.isArray(user.skills) ? user.skills : [];

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
     
      <div className="flex flex-col sm:flex-row sm:items-start gap-8 mb-12 rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 md:p-8">
        {user.profileImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={user.profileImage}
            alt=""
            className="w-32 h-32 rounded-full object-cover border-4 border-purple-500/50 shadow-lg"
          />
        ) : (
          <div className="w-32 h-32 rounded-full bg-gray-800/50 border-4 border-purple-500/20" />
        )}
        <div className="flex-1 space-y-2">
          <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight">{user.name || "Your profile"}</h1>
          {user.headline ? (
            <p className="text-muted-foreground">{user.headline}</p>
          ) : null}
          {user.email ? <p className="text-sm">{user.email}</p> : null}
          <div className="flex gap-3 mt-2">
            <Button asChild>
              <Link href="/profile-setup?edit=1">Edit Profile</Link>
            </Button>
            {/* LOGOUT BUTTON REMOVED FROM TOP */}
          </div>
        </div>
      </div>

      <Card className="mb-6 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200">
        <CardHeader className="border-b border-white/5">
          <CardTitle className="text-lg font-semibold">Education</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-1 pt-4">
          {user.college || user.degree || user.year ? (
            <>
              {user.college ? <p>College: {user.college}</p> : null}
              {user.degree ? <p>Degree: {user.degree}</p> : null}
              {user.year ? <p>Year: {user.year}</p> : null}
            </>
          ) : (
            <p className="text-muted-foreground">—</p>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200">
        <CardHeader className="border-b border-white/5">
          <CardTitle className="text-lg font-semibold">Skills</CardTitle>
        </CardHeader>
        <CardContent className="text-sm pt-4">
          {skills.length ? (
            <p>{skills.join(", ")}</p>
          ) : (
            <p className="text-muted-foreground">—</p>
          )}
        </CardContent>
      </Card>

      <Card className="mb-6 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200">
        <CardHeader className="border-b border-white/5">
          <CardTitle className="text-lg font-semibold">Experience & projects</CardTitle>
        </CardHeader>
        <CardContent className="text-sm whitespace-pre-wrap pt-4">
          {user.experience ? user.experience : <span className="text-muted-foreground">—</span>}
        </CardContent>
      </Card>

      <Card className="mb-6 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200">
        <CardHeader className="border-b border-white/5">
          <CardTitle className="text-lg font-semibold">Achievements</CardTitle>
        </CardHeader>
        <CardContent className="text-sm whitespace-pre-wrap pt-4">
          {user.achievements ? user.achievements : <span className="text-gray-400">—</span>}
        </CardContent>
      </Card>

      <Card className="mb-6 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200">
        <CardHeader className="border-b border-white/5">
          <CardTitle className="text-lg font-semibold">Resume</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2">
          {user.cvUrl ? (
            <a
              href={user.cvUrl}
              className="text-purple-400 hover:text-purple-300 underline font-medium transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              View uploaded resume
            </a>
          ) : (
            <p className="text-gray-400">No file uploaded</p>
          )}
          {user.cvText ? (
            <div className="mt-4 p-3 rounded-md bg-gray-800/50 border border-white/5 text-xs whitespace-pre-wrap max-h-48 overflow-y-auto text-gray-300">
              {user.cvText}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card className="mb-6 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200">
        <CardHeader className="border-b border-white/5">
          <CardTitle className="text-lg font-semibold">Certificates</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2 pt-4">
          {certs.length ? (
            <ul className="list-disc pl-5 space-y-1">
              {certs.map((url: string, i: number) => (
                <li key={i}>
                  <a
                    href={url}
                    className="text-purple-400 hover:text-purple-300 underline break-all transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Certificate {i + 1}
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-muted-foreground">—</p>
          )}
        </CardContent>
      </Card>

      {/* Links Card */}
      <Card className="mb-6 rounded-xl border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200">
        <CardHeader className="border-b border-white/5">
          <CardTitle className="text-lg font-semibold">Links</CardTitle>
        </CardHeader>
        <CardContent className="text-sm space-y-2 pt-4">
          {user.github ? (
            <p>
              GitHub:{" "}
              <a href={user.github} className="text-purple-400 hover:text-purple-300 underline break-all transition-colors" target="_blank" rel="noopener noreferrer">
                {user.github}
              </a>
            </p>
          ) : null}
          {user.linkedin ? (
            <p>
              LinkedIn:{" "}
              <a href={user.linkedin} className="text-purple-400 hover:text-purple-300 underline break-all transition-colors" target="_blank" rel="noopener noreferrer">
                {user.linkedin}
              </a>
            </p>
          ) : null}
          {user.portfolio ? (
            <p>
              Portfolio:{" "}
              <a href={user.portfolio} className="text-purple-400 hover:text-purple-300 underline break-all transition-colors" target="_blank" rel="noopener noreferrer">
                {user.portfolio}
              </a>
            </p>
          ) : null}
          {!user.github && !user.linkedin && !user.portfolio ? (
            <p className="text-muted-foreground">—</p>
          ) : null}
        </CardContent>
      </Card>

      {/* ✅ LOGOUT BUTTON BELOW LINKS CARD - RIGHT ALIGNED */}
      <form action="/api/logout" method="POST" className="mt-6">
  <button
    type="submit"
    style={{
      backgroundColor: "red",
      color: "white",
      padding: "10px 16px",
      borderRadius: "8px",
      border: "none",
      cursor: "pointer",
    }}
  >
    Logout
  </button>
</form>
    </div>
  );
}