"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import SwipeDeck from "@/components/swipe-deck";
import { Skeleton } from "@/components/ui/skeleton";
import { persistJobSeekerSession } from "@/lib/auth-session";

export function HomeGate() {
  const router = useRouter();
  const [showDeck, setShowDeck] = useState(false);

  useEffect(() => {
    const role = localStorage.getItem("role");
    const userId = localStorage.getItem("userId");
    const employerId = localStorage.getItem("employerId");

    if (!role || (role === "user" && !userId) || (role === "employer" && !employerId)) {
      router.replace("/welcome");
      return;
    }

    if (role === "employer") {
      router.replace("/employer/dashboard");
      return;
    }

    persistJobSeekerSession(
      userId!,
      localStorage.getItem("token") || undefined
    );

    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(`/api/users?userId=${encodeURIComponent(userId!)}`);
        if (cancelled) return;
        if (!res.ok) {
          router.replace("/profile-setup");
          return;
        }
        const user = await res.json();
        if (user.profileComplete === true) {
          localStorage.setItem("profileComplete", "true");
          if (!cancelled) setShowDeck(true);
        } else {
          localStorage.removeItem("profileComplete");
          router.replace("/profile-setup");
        }
      } catch {
        if (!cancelled) router.replace("/profile-setup");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [router]);

  if (!showDeck) {
    return (
      <div className="container mx-auto py-8 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-[420px] w-full max-w-md mx-auto rounded-xl" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <SwipeDeck />
    </div>
  );
}
