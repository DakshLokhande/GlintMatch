"use client";

import { useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface AppliedJobsTabsProps {
  pending: any[];
  accepted: any[];
  rejected: any[];
  userId: string;
}

const statusDisplay: Record<string, string> = {
  pending: "Pending",
  accepted: "Accepted",
  rejected: "Rejected",
};

export default function AppliedJobsTabs({ pending, accepted, rejected, userId }: AppliedJobsTabsProps) {
  const [activeTab, setActiveTab] = useState<"pending" | "accepted" | "rejected">("pending");

  const tabData: Record<string, any[]> = {
    pending,
    accepted,
    rejected,
  };

  const renderCard = (app: any) => {
    return (
      <Card key={app._id} className="rounded-lg border border-white/10 bg-white/5 hover:border-white/20 transition-all duration-200">
        <CardContent className="flex flex-col md:flex-row justify-between gap-4 pt-6">
          <div className="flex-1">
            <h2 className="text-lg font-semibold tracking-tight">{app.job?.title ?? "Unknown job"}</h2>
            <p className="text-sm text-gray-400 mt-1">{app.job?.company ?? ""} • {app.job?.location ?? ""}</p>
            <p className="text-sm mt-3">Status: <span className={`font-medium ${
              app.status === "accepted" ? "text-green-400" : 
              app.status === "rejected" ? "text-red-400" : 
              "text-yellow-400"
            }`}>{app.status === "accepted" ? "Accepted" : app.status === "rejected" ? "Rejected" : "Pending" }</span></p>
          </div>
          <div className="flex items-center gap-2 md:justify-end">
            {app.status === "accepted" ? (
              <Button asChild size="sm" className="bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-200 active:scale-95">
                <Link href={`/chat?jobId=${encodeURIComponent(app.jobId)}&userId=${encodeURIComponent(userId)}&receiverId=${encodeURIComponent(app.job?.employerId ?? "")}`}>
                  Open Chat
                </Link>
              </Button>
            ) : (
              <Button size="sm" variant="outline" disabled className="border border-gray-700 text-gray-400">
                Chat locked
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  const activeList = tabData[activeTab] || [];
  const tab = activeTab;

  return (
    <div>
      <div className="mb-6 flex items-center gap-2 border-b border-white/10 overflow-x-auto">
        {(["pending", "accepted", "rejected"] as const).map((tab) => {
          const isActive = activeTab === tab;
          const tabLabel = tab === "pending" ? "Pending" : tab === "accepted" ? "Accepted" : "Rejected";
          const tabColor = tab === "pending" ? "yellow" : tab === "accepted" ? "green" : "red";

          return (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-3 font-medium text-sm transition-all duration-200 whitespace-nowrap ${
                isActive
                  ? `text-${tabColor}-400 border-b-2 border-${tabColor}-400 bg-${tabColor}-400/10`
                  : `text-gray-400 hover:text-gray-200 border-b-2 border-transparent hover:border-gray-600`
              }`}
            >
              {tabLabel}
            </button>
          );
        })}
      </div>

      <div className="rounded-lg space-y-4">
        {activeList.length === 0 ? (
          <div className="p-8 text-center text-gray-400 rounded-lg border border-white/10 bg-white/5">
            No {tab === "pending" ? "pending" : tab === "accepted" ? "accepted" : "rejected"} applications
          </div>
        ) : (
          activeList.map((app) => renderCard(app))
        )}
      </div>
    </div>
  );
}
