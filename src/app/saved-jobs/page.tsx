"use client";

import { SavedJobCard } from "@/components/saved-job-card";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useEffect, useState } from "react";

async function getSavedJobs(userId: string | undefined) {
  if (!userId) return [];

  const base = process.env.NEXT_PUBLIC_API_BASE || "";
  const [savedRes, jobsRes] = await Promise.all([
    fetch(`${base}/api/saved-jobs`, { cache: "no-store" }),
    fetch(`${base}/api/jobs`, { cache: "no-store" }),
  ]);

  const saved = await savedRes.json();
  const jobs = await jobsRes.json();

  const userSaved = (saved as any[])
    .filter((s: { userId: string }) => s.userId === userId)
    .map((s: { jobId: string }) => jobs.find((j: { _id: string }) => String(j._id) === String(s.jobId)))
    .filter(Boolean);

  // ensure no duplicate job entries in UI even if backend duplicates happen
  const uniqueJobs = userSaved.filter((job, idx, arr) =>
    arr.findIndex((j) => String(j._id) === String(job._id)) === idx
  );

  return uniqueJobs;
}

export default function SavedJobsPage() {
  const [savedJobs, setSavedJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSavedJobs = async () => {
      const userId = localStorage.getItem("userId");
      const jobs = await getSavedJobs(userId);
      setSavedJobs(jobs);
      setIsLoading(false);
    };

    fetchSavedJobs();
  }, []);

  const handleDelete = (jobId: string) => {
    setSavedJobs(prev => prev.filter(job => job._id !== jobId));
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
        <div className="flex items-center gap-3 mb-8 md:mb-10">
          <Bookmark className="h-8 w-8 text-purple-400" />
          <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight">Saved Jobs</h1>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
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
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
      <div className="flex items-center gap-3 mb-8 md:mb-10">
        <Bookmark className="h-8 w-8 text-purple-400" />
        <h1 className="text-3xl md:text-4xl font-headline font-bold tracking-tight">Saved Jobs</h1>
      </div>

      {savedJobs.length > 0 ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {savedJobs.map((job: any) => (
            <SavedJobCard
              key={job._id}
              job={{
                ...job,
                id: job._id,
                images: job.images || [],
                matchPercentage: job.matchPercentage || 50,
              }}
              onDelete={handleDelete}
            />
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm p-8 md:p-12 text-center max-w-md mx-auto space-y-4">
          <div className="mx-auto w-16 h-16 rounded-full bg-purple-500/10 flex items-center justify-center">
            <Bookmark className="w-8 h-8 text-purple-400" />
          </div>
          <h2 className="text-2xl font-semibold tracking-tight">No Saved Jobs</h2>
          <p className="text-gray-400 text-sm">You haven't saved any jobs yet. Start swiping to save jobs you love.</p>
          <Button asChild className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg mt-4">
            <Link href="/">Discover Jobs</Link>
          </Button>
        </div>
      )}
    </div>
  );
}