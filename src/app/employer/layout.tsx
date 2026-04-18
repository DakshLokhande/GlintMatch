import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function EmployerSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const role = cookieStore.get("gm_role")?.value;
  const employerId = cookieStore.get("gm_employerId")?.value;

  if (!employerId || role !== "employer") {
    redirect("/");
  }

  return <>{children}</>;
}
