"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";

export default function AdminEmployersPage() {
  const [employers, setEmployers] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [deletingIds, setDeletingIds] = useState<string[]>([]);

  useEffect(() => {
    async function fetchEmployers() {
      const [employersRes, jobsRes] = await Promise.all([
        fetch("/api/employers", { cache: "no-store" }),
        fetch("/api/jobs", { cache: "no-store" }),
      ]);

      const employersData = await employersRes.json();
      const jobsData = await jobsRes.json();

      const jobsByEmployer = (Array.isArray(jobsData) ? jobsData : []).reduce((acc: Record<string, number>, job: any) => {
        const employerId = job.employerId;
        if (employerId) {
          acc[employerId] = (acc[employerId] || 0) + 1;
        }
        return acc;
      }, {});

      const employersWithJobs = (Array.isArray(employersData) ? employersData : []).map((employer: any) => ({
        ...employer,
        jobsPosted: jobsByEmployer[employer.employerId] || 0,
      }));

      setEmployers(employersWithJobs);
    }
    fetchEmployers();
  }, []);

  const handleDeleteEmployer = async (employerId: string) => {
    if (!window.confirm("Are you sure you want to delete this employer? This action cannot be undone.")) {
      return;
    }

    setDeletingIds((prev) => [...prev, employerId]);
    const res = await fetch(`/api/employers?employerId=${encodeURIComponent(employerId)}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setEmployers((current) => current.filter((employer) => (employer.employerId || employer._id) !== employerId));
    } else {
      const data = await res.json().catch(() => null);
      alert(data?.error || "Failed to delete employer.");
    }

    setDeletingIds((prev) => prev.filter((id) => id !== employerId));
  };

  const filteredEmployers = employers.filter(employer =>
    employer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    employer.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-16 md:py-24">
      <h1 className="text-3xl font-bold mb-8">Employers Management</h1>

      <Card className="border border-white/10 bg-gradient-to-br from-gray-900 to-gray-950 shadow-md backdrop-blur-0">
        <CardHeader>
          <CardTitle className="text-xl font-semibold">All Employers</CardTitle>
          <Input
            placeholder="Search by company name or email..."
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
                  <th className="text-left p-4 text-gray-300 font-medium">Company Name</th>
                  <th className="text-left p-4 text-gray-300 font-medium">Recruiter Name</th>
                  <th className="text-left p-4 text-gray-300 font-medium">Jobs Posted</th>
                  <th className="text-right p-4 text-gray-300 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredEmployers.map((employer: any) => (
                  <tr key={employer.employerId || employer._id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                    <td className="p-4 text-white">{employer.name || "N/A"}</td>
                    <td className="p-4 text-gray-300">{employer.email}</td>
                    <td className="p-4 text-white">{employer.jobsPosted}</td>
                    <td className="p-4 text-right">
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={deletingIds.includes(employer.employerId || employer._id)}
                        onClick={() => handleDeleteEmployer(employer.employerId || employer._id)}
                      >
                        {deletingIds.includes(employer.employerId || employer._id) ? "Deleting..." : "Delete"}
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