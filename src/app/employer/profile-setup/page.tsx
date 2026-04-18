import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { EmployerProfileForm } from "@/components/employer/employer-profile-form";

export default async function EmployerProfileSetupPage() {
  const cookieStore = await cookies();
  const role = cookieStore.get("gm_role")?.value;
  const employerId = cookieStore.get("gm_employerId")?.value;

  if (!employerId || role !== "employer") {
    redirect("/");
  }

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
      <div className="space-y-8">
        <div className="space-y-3">
          <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight">Complete Your Company Profile</h1>
          <p className="text-gray-400 text-lg">Let candidates learn about your company. This helps attract the right talent.</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-8">
          <EmployerProfileForm employerId={employerId} isSetupMode={true} />
        </div>
      </div>
    </div>
  );
}
