import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export default async function AdminSectionLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const role = cookieStore.get("gm_role")?.value;

  if (role !== "admin") {
    redirect("/");
  }

  return <>{children}</>;
}