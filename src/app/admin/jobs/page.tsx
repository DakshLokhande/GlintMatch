"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  useEffect(() => {
    async function fetchJobs() {
      const res = await fetch("/api/jobs", { cache: "no-store" });
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    }
    fetchJobs();
  }, []);

  const handleDeleteJob = async (jobId: string) => {
    if (!window.confirm("Are you sure you want to delete this job? This action cannot be undone.")) {
      return;
    }

    setDeletingIds((prev) => [...prev, jobId]);
    const res = await fetch(`/api/jobs?jobId=${encodeURIComponent(jobId)}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setJobs((current) => current.filter((job) => job._id !== jobId));
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Failed to delete job.");
    }

    setDeletingIds((prev) => prev.filter((id) => id !== jobId));
  };

  const filteredJobs = jobs.filter(job =>
    job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-16 md:py-24">
      <h1 className="text-3xl font-bold mb-8">Jobs Management</h1>

      <Card className="border border-white/10 bg-gradient-to-br from-gray-900 to-gray-950 shadow-md backdrop-blur-0">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">All Jobs</CardTitle>
          <Input
            placeholder="Search by job title or company..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm bg-gray-800 border-gray-700 text-white placeholder:text-gray-400"
          />
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  <th className="text-left p-4 text-gray-300 font-medium">Job Title</th>
                  <th className="text-left p-4 text-gray-300 font-medium">Company</th>
                  <th className="text-left p-4 text-gray-300 font-medium">Status</th>
                  <th className="text-right p-4 text-gray-300 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredJobs.map((job: any) => (
                  <tr key={job._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 text-white">{job.title}</td>
                    <td className="p-4 text-gray-300">{job.company || "Unknown"}</td>
                    <td className="p-4">
                      <Badge variant="default" className="bg-green-600 hover:bg-green-700">Active</Badge>
                    </td>
                    <td className="p-4 text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={deletingIds.includes(job._id)}
                        onClick={() => handleDeleteJob(job._id)}
                      >
                        {deletingIds.includes(job._id) ? "Deleting..." : "Delete"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}