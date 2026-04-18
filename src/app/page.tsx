import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import SwipeDeck from "@/components/swipe-deck";

export default async function Home() {
  const cookieStore = await cookies();

  const role = cookieStore?.get("gm_role")?.value || null;
  const userId = cookieStore?.get("gm_userId")?.value || null;

  // If NOT logged in → go to welcome
  if (!userId) {
    redirect("/welcome");
  }

  // If employer → go to employer dashboard
  if (role === "employer") {
    redirect("/employer/dashboard");
  }

  // If user → show discover (swipe)
  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
      <SwipeDeck />
    </div>
  );
}