"use client";

import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  BarChart,
  Bar,
} from "recharts";
import { ArrowRight, Bell, Briefcase, Users, TrendingUp } from "lucide-react";

type DateSeriesItem = {
  date: string;
  label: string;
  count: number;
};

type RecentUser = {
  id: string;
  name: string;
  email: string;
  createdAt?: string;
};

type RecentJob = {
  id: string;
  title: string;
  company: string;
  createdAt?: string;
};

type InsightItem = {
  label: string;
  value: number;
};

type Insights = {
  mostAppliedJob: InsightItem;
  mostActiveEmployer: InsightItem;
  mostCommonCategory: InsightItem;
};

type ReportSummary = {
  reportedUsers: number;
  reportedJobs: number;
  reportedEmployers: number;
};

type Props = {
  applicationsOverTime: DateSeriesItem[];
  jobsOverTime: DateSeriesItem[];
  recentUsers: RecentUser[];
  recentJobs: RecentJob[];
  insights: Insights;
  reportSummary: ReportSummary;
};

const formatTimeAgo = (dateString?: string) => {
  if (!dateString) return "Unknown";
  const date = new Date(dateString);
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
};

export default function AdminDashboardAnalytics({
  applicationsOverTime,
  jobsOverTime,
  recentUsers,
  recentJobs,
  insights,
  reportSummary,
}: Props) {
  return (
    <div className="space-y-10">
      <section className="space-y-4">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-muted-foreground">
              Analytics Overview
            </p>
            <h2 className="text-2xl font-bold">Performance trends</h2>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button
              asChild
              className="bg-violet-600 hover:bg-violet-700 text-white transition-all duration-200 active:scale-95"
            >
              <Link href="/admin/reports">View Reports</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Applications Over Time</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground">Daily application volume for the last week.</div>
              <ChartContainer
                id="applications-over-time"
                className="h-[320px]"
                config={{ count: { color: "#c084fc" } }}
              >
                <LineChart data={applicationsOverTime} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(148,163,184,0.15)" strokeDasharray="4 4" />
                  <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Line type="monotone" dataKey="count" stroke="var(--color-count)" strokeWidth={3} dot={{ r: 4, fill: "#ddd" }} activeDot={{ r: 6 }} />
                </LineChart>
              </ChartContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Jobs Posted Over Time</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-sm text-muted-foreground">New job postings created in the last 7 days.</div>
              <ChartContainer
                id="jobs-over-time"
                className="h-[320px]"
                config={{ count: { color: "#8b5cf6" } }}
              >
                <BarChart data={jobsOverTime} margin={{ top: 16, right: 16, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(148,163,184,0.15)" strokeDasharray="4 4" />
                  <XAxis dataKey="label" tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#94a3b8", fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill="var(--color-count)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="bg-slate-950/60 rounded-3xl p-5">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.24em] text-muted-foreground">Latest Users</p>
                      <h3 className="text-lg font-semibold">Newly registered</h3>
                    </div>
                    <Users className="h-5 w-5 text-violet-300" />
                  </div>
                  <div className="space-y-4">
                    {recentUsers.map((user) => (
                      <div key={user.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 transition-all hover:border-violet-400/30 hover:shadow-purple-900/10">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">{user.name}</p>
                            <p className="text-sm text-muted-foreground">{user.email}</p>
                          </div>
                          <p className="text-xs font-medium text-violet-300">{formatTimeAgo(user.createdAt)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-950/60 rounded-3xl p-5">
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div>
                      <p className="text-sm uppercase tracking-[0.24em] text-muted-foreground">Latest Jobs</p>
                      <h3 className="text-lg font-semibold">New postings</h3>
                    </div>
                    <Briefcase className="h-5 w-5 text-violet-300" />
                  </div>
                  <div className="space-y-4">
                    {recentJobs.map((job) => (
                      <div key={job.id} className="rounded-2xl border border-white/10 bg-white/5 p-4 transition-all hover:border-violet-400/30 hover:shadow-purple-900/10">
                        <div className="flex items-center justify-between gap-3">
                          <div>
                            <p className="font-semibold">{job.title}</p>
                            <p className="text-sm text-muted-foreground">{job.company}</p>
                          </div>
                          <p className="text-xs font-medium text-violet-300">{formatTimeAgo(job.createdAt)}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  {
                    title: "Most Applied Job",
                    value: insights.mostAppliedJob.label,
                    subtitle: `${insights.mostAppliedJob.value} applications`,
                  },
                  {
                    title: "Top Employer",
                    value: insights.mostActiveEmployer.label,
                    subtitle: `${insights.mostActiveEmployer.value} jobs`,
                  },
                  {
                    title: "Common Category",
                    value: insights.mostCommonCategory.label,
                    subtitle: `${insights.mostCommonCategory.value} listings`,
                  },
                ].map((item) => (
                  <div key={item.title} className="rounded-3xl border border-white/10 bg-slate-950/70 p-5 transition-all hover:border-violet-400/40 hover:shadow-purple-900/10">
                    <p className="text-sm text-muted-foreground">{item.title}</p>
                    <h3 className="mt-3 text-lg font-semibold text-white">{item.value}</h3>
                    <p className="mt-2 text-sm text-muted-foreground">{item.subtitle}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>System Alerts</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-center">
                  <p className="text-sm text-muted-foreground">Reported Users</p>
                  <p className="mt-3 text-2xl font-semibold text-violet-300">{reportSummary.reportedUsers}</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-center">
                  <p className="text-sm text-muted-foreground">Reported Jobs</p>
                  <p className="mt-3 text-2xl font-semibold text-violet-300">{reportSummary.reportedJobs}</p>
                </div>
                <div className="rounded-3xl border border-white/10 bg-white/5 p-4 text-center">
                  <p className="text-sm text-muted-foreground">Reported Employers</p>
                  <p className="mt-3 text-2xl font-semibold text-violet-300">{reportSummary.reportedEmployers}</p>
                </div>
              </div>
              <Button asChild className="w-full bg-violet-600 hover:bg-violet-700 text-white transition-all duration-200 active:scale-95">
                <Link href="/admin/reports">View Reports</Link>
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3">
                {[
                  { label: "View Users", href: "/admin/users" },
                  { label: "View Employers", href: "/admin/employers" },
                  { label: "View Jobs", href: "/admin/jobs" },
                ].map((action) => (
                  <Button
                    key={action.href}
                    asChild
                    className="justify-between rounded-3xl bg-slate-900/90 hover:bg-slate-800 text-white transition-all duration-200 active:scale-95"
                  >
                    <Link href={action.href}>
                      <span>{action.label}</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
