"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import JobCard from "./job-card";
import { Button } from "./ui/button";
import { X, Heart, Star } from "lucide-react";
import { Skeleton } from "./ui/skeleton";
import { getAiJobRecommendations } from "@/ai/flows/ai-job-recommendations";
import { toast } from "@/hooks/use-toast";
import { useSprings, animated, to as interpolate } from "@react-spring/web";
import { MessageCircle } from "lucide-react";

type Job = {
  _id: string;
  title: string;
  company: string;
  location: string;
  salaryRange: string;
  type: string;
  industry: string;
  workMode: string;
  description: string;
  requirements: string[];
  image?: string; // ✅ NEW
};

const to = (i: number) => ({
  x: 0,
  y: i * -4,
  scale: 1,
  rot: 0,
  delay: i * 100,
});

const from = (_i: number) => ({
  x: 0,
  rot: 0,
  scale: 1.5,
  y: -1000,
});

const trans = (r: number, s: number) =>
  `rotate(${r}deg) scale(${s})`;

const SwipeDeck = () => {
  const [jobs, setJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [gone] = useState(() => new Set<number>());
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [lastClickTime, setLastClickTime] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const fetchJobs = async () => {
      setIsLoading(true);
      try {
        const uid = localStorage.getItem("userId");
        if (!uid) {
          router.replace("/welcome");
          setIsLoading(false);
          return;
        }

        // ✅ NEW: Use /api/jobs with userId for skill-based matching
        const res = await fetch(`/api/jobs?userId=${encodeURIComponent(uid)}`);
        const dbJobs: Job[] = await res.json();

        const jobsForAI = dbJobs.map((job) => ({
          jobId: job._id,
          title: job.title,
          description: job.description,
          requirements: job.requirements,
          location: job.location,
          salaryRange: job.salaryRange,
          jobType: job.type,
          industry: job.industry,
          workMode: job.workMode,
          experienceLevel: "Any",
        }));

        let userProfileForAI = `Name: \nSkills: \nCV: `;
        try {
          const ur = await fetch(`/api/users?userId=${encodeURIComponent(uid)}`);
          if (ur.ok) {
            const u = await ur.json();
            const skillsText = Array.isArray(u.skills) ? u.skills.join(", ") : "";
            userProfileForAI = `Name: ${u.name ?? ""}\nSkills: ${skillsText}\nCV: ${u.cvText ?? ""}`;
            localStorage.setItem(
              "userProfile",
              JSON.stringify({
                fullName: u.name ?? "",
                skills: u.skills ?? [],
                cvText: u.cvText ?? "",
              })
            );
          }
        } catch {
          /* use minimal profile */
        }

        let recommendations: any[] = [];

        try {
          recommendations = await getAiJobRecommendations({
            userId: uid,
            userProfile: userProfileForAI,
            jobs: jobsForAI,
            currentPreferences: "All",
          });
        } catch {
          recommendations = [];
        }

        const recMap = new Map(
          recommendations.map((r) => [r.jobId, r])
        );

        const finalJobs = dbJobs.map((job) => ({
          ...job,
          id: job._id,
          isAIPick: recMap.has(job._id),
          matchPercentage: recMap.get(job._id)?.matchPercentage ?? 50,

          // ✅ KEY FIX (IMAGE SUPPORT)
          images: job.image ? [job.image] : [],
        }));

        setJobs(finalJobs);
      } catch (error) {
        console.error(error);
        toast({
          title: "Error",
          description: "Failed to load jobs",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [router]);

  const [props, api] = useSprings(jobs.length, (i) => ({
    ...to(i),
    from: from(i),
  }));

  useEffect(() => {
    api.start((i) => to(i));
  }, [jobs]);

  async function applyToJob(jobId: string) {
    const uid = localStorage.getItem("userId");
    if (!uid) return;

    await fetch("/api/applications", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: uid,
        jobId,
      }),
    });

    toast({
      title: "Applied!",
    });
  }

  async function saveJob(jobId: string) {
    const uid = localStorage.getItem("userId");
    if (!uid) return;

    await fetch("/api/saved-jobs", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: uid,
        jobId,
      }),
    });
  }

  const handleActionClick = async (action: "like" | "nope" | "super") => {
    const topCardIndex = jobs.length - 1 - gone.size;
    if (topCardIndex < 0) return;

    const job = jobs[topCardIndex];

    if (action === "like") {
      await applyToJob(job._id);
      toast({ title: "Applied! ✅", description: job.title });
    }

    if (action === "super") {
      await applyToJob(job._id);
      await saveJob(job._id);
      toast({ title: "Applied & Saved! ⭐", description: job.title });
    }

    if (action === "nope") {
      toast({ title: "Passed ❌", description: job.title });
    }

    gone.add(topCardIndex);
    const xDir = action === "nope" ? -1 : 1;
    const yDir = action === "super" ? -1 : 0;

    api.start((i) => {
      if (i !== topCardIndex) return;
      return {
        x: action === "super" ? 0 : (200 + window.innerWidth) * xDir,
        y: action === "super" ? -(200 + window.innerHeight) : 0,
        rot: action === "super" ? 0 : xDir * 10 * 3,
      };
    });
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0 && e.button !== 2) return; // Only left and right mouse buttons
    setDragStart({ x: e.clientX, y: e.clientY });
    const now = Date.now();
    if (now - lastClickTime < 300) {
      // Double click - save
      handleActionClick("super");
    }
    setLastClickTime(now);
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    if (e.button !== 0 && e.button !== 2) return; // Only left and right mouse buttons
    const deltaX = e.clientX - dragStart.x;
    const deltaY = e.clientY - dragStart.y;
    const threshold = 50;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      if (deltaX > threshold) {
        // Swipe right - apply
        handleActionClick("like");
      } else if (deltaX < -threshold) {
        // Swipe left - reject
        handleActionClick("nope");
      }
    } else {
      if (deltaY < -threshold) {
        // Swipe up - save
        handleActionClick("super");
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center gap-8 pb-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
          {Array(6).fill(0).map((_, i) => (
            <div key={i} className="rounded-xl border border-white/10 bg-white/5 p-6 space-y-4 animate-pulse">
              <div className="h-[250px] bg-gray-800/50 rounded-lg" />
              <div className="space-y-2">
                <div className="h-6 bg-gray-800/50 rounded w-3/4" />
                <div className="h-4 bg-gray-800/50 rounded w-1/2" />
              </div>
              <div className="flex gap-2 pt-2">
                <div className="h-6 bg-gray-800/50 rounded px-3 w-20" />
                <div className="h-6 bg-gray-800/50 rounded px-3 w-20" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-8 pb-20">
      <div className="text-center mb-4">
        <h2 className="text-xl font-semibold text-gray-200">Discover Jobs</h2>
        <p className="text-sm text-gray-400 mt-1">Swipe right to apply, left to pass, up to save, or double-click to save</p>
      </div>
      <div className="relative w-full max-w-sm h-[700px] cursor-grab active:cursor-grabbing" onMouseDown={handleMouseDown} onMouseUp={handleMouseUp} onContextMenu={(e) => e.preventDefault()}>
        {props.map(({ x, y, rot, scale }, i) => (
          <animated.div
            key={jobs[i].id}
            style={{
              x,
              y,
              transform: interpolate([rot, scale], trans),
            }}
            className="absolute inset-0"
          >
            <animated.div className="w-full h-full">
              <JobCard job={jobs[i]} />
            </animated.div>
          </animated.div>
        ))}
      </div>

      <div className="flex gap-4 mt-8">
        <Button 
          onClick={() => handleActionClick("nope")}
          className="rounded-full p-3 bg-red-500/20 hover:bg-red-500/30 text-red-400 border border-red-500/30 transition-all duration-200 active:scale-95 hover:scale-110 shadow-sm hover:shadow-lg"
          size="icon"
          aria-label="Pass on job"
        >
          <X className="w-6 h-6" />
        </Button>
        <Button 
          onClick={() => handleActionClick("super")}
          className="rounded-full p-3 bg-purple-600 hover:bg-purple-700 text-white transition-all duration-200 active:scale-95 hover:scale-110 shadow-md hover:shadow-lg"
          size="icon"
          aria-label="Save and apply"
        >
          <Star className="w-6 h-6" />
        </Button>
        <Button 
          onClick={() => handleActionClick("like")}
          className="rounded-full p-3 bg-green-500/20 hover:bg-green-500/30 text-green-400 border border-green-500/30 transition-all duration-200 active:scale-95 hover:scale-110 shadow-sm hover:shadow-lg"
          size="icon"
          aria-label="Apply for job"
        >
          <Heart className="w-6 h-6" />
        </Button>
      </div>
    </div>
  );
};

export default SwipeDeck;