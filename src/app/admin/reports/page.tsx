"use client";

import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Eye, FileText, Github, Linkedin, Globe } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ReportedInfo {
  userId?: string;
  name?: string;
  email?: string;
  headline?: string;
  college?: string;
  degree?: string;
  year?: string;
  skills?: string[];
  experience?: string;
  achievements?: string;
  profileImage?: string;
  certificateUrls?: string[];
  github?: string;
  linkedin?: string;
  portfolio?: string;
  industry?: string;
  cvUrl?: string;
  cvText?: string;
  radius?: number;
  profileComplete?: boolean;
  extractedSkills?: string[];
  createdAt?: string;
  companyName?: string;
  company?: string;
  title?: string;
  location?: string;
}

interface Report {
  _id: string;
  reportedBy: string;
  reportedByType: 'user' | 'employer';
  reportedType: 'user' | 'employer' | 'job';
  reportedId: string;
  reportedInfo?: ReportedInfo | null;
  reasons: string[];
  description?: string;
  status: 'pending' | 'reviewed' | 'resolved';
  createdAt: string;
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [deletingIds, setDeletingIds] = useState<string[]>([]);
  const [dismissingReports, setDismissingReports] = useState<string[]>([]);

  useEffect(() => {
    async function fetchReports() {
      const res = await fetch("/api/reports");
      const data = await res.json();
      setReports(Array.isArray(data) ? data : []);
    }
    fetchReports();
  }, []);

  const groupReports = (type: 'user' | 'employer' | 'job') => {
    return reports.filter(r => r.reportedType === type);
  };

  const getReportCount = (reportedId: string, type: string) => {
    return reports.filter(r => r.reportedId === reportedId && r.reportedType === type).length;
  };

  const uniqueReported = (type: 'user' | 'employer' | 'job') => {
    const filtered = reports.filter(r => r.reportedType === type);
    const unique = filtered.reduce((acc, report) => {
      if (!acc[report.reportedId]) {
        acc[report.reportedId] = {
          id: report.reportedId,
          reports: filtered.filter(r => r.reportedId === report.reportedId),
          reportedInfo: report.reportedInfo || null,
        };
      }
      return acc;
    }, {} as Record<string, { id: string; reports: Report[]; reportedInfo: Report['reportedInfo'] }>);
    return Object.values(unique);
  };

  const handleDeleteReportedEntity = async (reportedId: string, reportedType: 'user' | 'employer' | 'job') => {
    const confirmed = window.confirm('Delete this reported entity and remove all associated reports? This cannot be undone.');
    if (!confirmed) return;

    setDeletingIds((prev) => [...prev, `${reportedType}:${reportedId}`]);

    let endpoint = '';
    if (reportedType === 'user') endpoint = `/api/users?userId=${encodeURIComponent(reportedId)}`;
    if (reportedType === 'employer') endpoint = `/api/employers?employerId=${encodeURIComponent(reportedId)}`;
    if (reportedType === 'job') endpoint = `/api/jobs?jobId=${encodeURIComponent(reportedId)}`;

    try {
      const res = await fetch(endpoint, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Failed to delete entity.');
      }
      setReports((current) => current.filter((report) => !(report.reportedId === reportedId && report.reportedType === reportedType)));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to delete entity.';
      alert(message);
    } finally {
      setDeletingIds((prev) => prev.filter((id) => id !== `${reportedType}:${reportedId}`));
    }
  };

  const handleDismissReport = async (reportId: string) => {
    setDismissingReports((prev) => [...prev, reportId]);

    try {
      const res = await fetch(`/api/reports?reportId=${encodeURIComponent(reportId)}`, {
        method: 'DELETE',
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error || 'Failed to dismiss report.');
      }

      setReports((current) => current.filter((report) => report._id !== reportId));
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to dismiss report.';
      alert(message);
    } finally {
      setDismissingReports((prev) => prev.filter((id) => id !== reportId));
    }
  };

  return (
    <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-16 md:py-24">
      <h1 className="text-3xl font-bold mb-8">Reports Management</h1>

      <Tabs defaultValue="users" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="users">Reported Users ({uniqueReported('user').length})</TabsTrigger>
          <TabsTrigger value="employers">Reported Employers ({uniqueReported('employer').length})</TabsTrigger>
          <TabsTrigger value="jobs">Reported Jobs ({uniqueReported('job').length})</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <CardTitle>Reported Job Seekers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {uniqueReported('user').map((item) => (
                  <div key={item.id} className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between p-4 border rounded-lg">
                    <div className="flex items-start gap-3 flex-1">
                      {item.reportedInfo?.profileImage ? (
                        <img
                          src={item.reportedInfo.profileImage}
                          alt={item.reportedInfo.name}
                          className="w-12 h-12 rounded-lg object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-700 flex items-center justify-center text-gray-400 font-semibold flex-shrink-0">
                          {(item.reportedInfo?.name || 'U').charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div>
                        <p className="font-medium">
                          {item.reportedInfo?.name ? item.reportedInfo.name : item.reportedInfo?.email?.split('@')[0] || `User`}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {item.reportedInfo?.email || `ID: ${item.id.substring(0, 8)}...`}
                        </p>
                        {item.reportedInfo?.headline ? (
                          <p className="text-sm text-gray-400">{item.reportedInfo.headline}</p>
                        ) : null}
                        {item.reportedInfo?.college ? (
                          <p className="text-xs text-gray-500">{item.reportedInfo.college}</p>
                        ) : null}
                        <p className="text-sm text-muted-foreground mt-1">
                          {item.reports.length} report{item.reports.length > 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* View Full Profile */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm" className="bg-blue-600/20 hover:bg-blue-600/30 text-blue-400 border-blue-500/50">
                            <Eye className="w-4 h-4 mr-2" />
                            Full Profile
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle className="flex items-center gap-3">
                              {item.reportedInfo?.profileImage ? (
                                <img
                                  src={item.reportedInfo.profileImage}
                                  alt={item.reportedInfo.name}
                                  className="w-12 h-12 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-12 h-12 rounded-full bg-gray-700 flex items-center justify-center text-gray-400 font-semibold">
                                  {(item.reportedInfo?.name || 'U').charAt(0).toUpperCase()}
                                </div>
                              )}
                              <div>
                                <div>{item.reportedInfo?.name}</div>
                                <div className="text-sm font-normal text-muted-foreground">{item.reportedInfo?.email}</div>
                              </div>
                            </DialogTitle>
                            <DialogDescription>Complete Profile Details from Database</DialogDescription>
                          </DialogHeader>

                          <div className="space-y-6">
                            {/* Basic Info */}
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase">Full Name</p>
                                <p className="text-sm text-foreground">{item.reportedInfo?.name || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase">Email</p>
                                <p className="text-sm text-foreground">{item.reportedInfo?.email || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase">User ID</p>
                                <p className="text-sm text-foreground font-mono">{item.reportedInfo?.userId || 'N/A'}</p>
                              </div>
                              <div>
                                <p className="text-xs font-semibold text-gray-500 uppercase">Industry</p>
                                <p className="text-sm text-foreground">{item.reportedInfo?.industry || 'N/A'}</p>
                              </div>
                            </div>

                            <hr className="border-gray-700" />

                            {/* Education & Career */}
                            <div>
                              <h3 className="font-semibold text-foreground mb-3">Education & Career</h3>
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <p className="text-xs font-semibold text-gray-500 uppercase">Headline</p>
                                  <p className="text-sm text-foreground">{item.reportedInfo?.headline || 'N/A'}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-gray-500 uppercase">Degree</p>
                                  <p className="text-sm text-foreground">{item.reportedInfo?.degree || 'N/A'}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-gray-500 uppercase">College</p>
                                  <p className="text-sm text-foreground">{item.reportedInfo?.college || 'N/A'}</p>
                                </div>
                                <div>
                                  <p className="text-xs font-semibold text-gray-500 uppercase">Year of Study</p>
                                  <p className="text-sm text-foreground">{item.reportedInfo?.year || 'N/A'}</p>
                                </div>
                              </div>
                            </div>

                            <hr className="border-gray-700" />

                            {/* Skills */}
                            {(item.reportedInfo?.skills?.length || 0) > 0 && (
                              <div>
                                <h3 className="font-semibold text-foreground mb-3">Skills</h3>
                                <div className="flex flex-wrap gap-2">
                                  {item.reportedInfo?.skills?.map((skill, idx) => (
                                    <Badge key={idx} variant="secondary" className="bg-purple-500/20 text-purple-300 border-purple-500/50">
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {(item.reportedInfo?.extractedSkills?.length || 0) > 0 && (
                              <div>
                                <h3 className="font-semibold text-foreground mb-3">Extracted Skills from CV</h3>
                                <div className="flex flex-wrap gap-2">
                                  {item.reportedInfo?.extractedSkills?.map((skill, idx) => (
                                    <Badge key={idx} variant="outline" className="bg-blue-500/10 text-blue-300 border-blue-500/30">
                                      {skill}
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Experience */}
                            {item.reportedInfo?.experience && (
                              <div>
                                <h3 className="font-semibold text-foreground mb-3">Experience</h3>
                                <p className="text-sm text-foreground whitespace-pre-wrap">{item.reportedInfo.experience}</p>
                              </div>
                            )}

                            {/* Achievements */}
                            {item.reportedInfo?.achievements && (
                              <div>
                                <h3 className="font-semibold text-foreground mb-3">Achievements</h3>
                                <p className="text-sm text-foreground whitespace-pre-wrap">{item.reportedInfo.achievements}</p>
                              </div>
                            )}

                            {/* CV & Documents */}
                            <div>
                              <h3 className="font-semibold text-foreground mb-3">Documents & Links</h3>
                              <div className="space-y-2">
                                {item.reportedInfo?.cvUrl && (
                                  <div className="flex items-center gap-2">
                                    <FileText className="w-4 h-4 text-gray-400" />
                                    <a href={item.reportedInfo.cvUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 hover:text-blue-300 underline">
                                      Download CV
                                    </a>
                                  </div>
                                )}
                                {item.reportedInfo?.github && (
                                  <div className="flex items-center gap-2">
                                    <Github className="w-4 h-4 text-gray-400" />
                                    <a href={`https://github.com/${item.reportedInfo.github}`} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 hover:text-blue-300 underline">
                                      {item.reportedInfo.github}
                                    </a>
                                  </div>
                                )}
                                {item.reportedInfo?.linkedin && (
                                  <div className="flex items-center gap-2">
                                    <Linkedin className="w-4 h-4 text-gray-400" />
                                    <a href={`https://linkedin.com/in/${item.reportedInfo.linkedin}`} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 hover:text-blue-300 underline">
                                      {item.reportedInfo.linkedin}
                                    </a>
                                  </div>
                                )}
                                {item.reportedInfo?.portfolio && (
                                  <div className="flex items-center gap-2">
                                    <Globe className="w-4 h-4 text-gray-400" />
                                    <a href={item.reportedInfo.portfolio} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-400 hover:text-blue-300 underline">
                                      Portfolio Website
                                    </a>
                                  </div>
                                )}
                              </div>
                            </div>

                            {/* Certificates */}
                            {(item.reportedInfo?.certificateUrls?.length || 0) > 0 && (
                              <div>
                                <h3 className="font-semibold text-foreground mb-3">Certificates</h3>
                                <div className="grid grid-cols-2 gap-3">
                                  {item.reportedInfo?.certificateUrls?.map((cert, idx) => (
                                    <a key={idx} href={cert} target="_blank" rel="noopener noreferrer" className="p-2 border border-gray-600 rounded hover:bg-gray-800/50 transition-all text-center">
                                      <p className="text-xs text-gray-400">Certificate {idx + 1}</p>
                                      <p className="text-xs text-blue-400 hover:text-blue-300 truncate">View</p>
                                    </a>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Meta Info */}
                            <div className="bg-gray-900/50 p-3 rounded-lg">
                              <div className="grid grid-cols-2 gap-2 text-xs">
                                <div>
                                  <p className="text-gray-500">Profile Complete</p>
                                  <p className="text-foreground">{item.reportedInfo?.profileComplete ? '✓ Yes' : '✗ No'}</p>
                                </div>
                                <div>
                                  <p className="text-gray-500">Preferred Radius</p>
                                  <p className="text-foreground">{item.reportedInfo?.radius ? `${item.reportedInfo.radius} km` : 'N/A'}</p>
                                </div>
                                <div className="col-span-2">
                                  <p className="text-gray-500">Member Since</p>
                                  <p className="text-foreground text-xs">{item.reportedInfo?.createdAt ? new Date(item.reportedInfo.createdAt).toLocaleDateString() : 'N/A'}</p>
                                </div>
                              </div>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      {/* View Reports */}
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View Reports
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Reports for User {item.reportedInfo?.name ?? item.id}</DialogTitle>
                            <DialogDescription>
                              All reports submitted for this user
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            {item.reports.map((report) => (
                              <div key={report._id} className="p-4 border rounded-lg">
                                <div className="flex justify-between items-start mb-2">
                                  <Badge variant="outline">
                                    {report.reportedByType} reported
                                  </Badge>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">
                                      {new Date(report.createdAt).toLocaleDateString()}
                                    </span>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      disabled={dismissingReports.includes(report._id)}
                                      onClick={() => handleDismissReport(report._id)}
                                      className="text-gray-400 hover:text-gray-200"
                                    >
                                      {dismissingReports.includes(report._id) ? 'Dismissing...' : 'Dismiss'}
                                    </Button>
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <strong>Reasons:</strong>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {report.reasons.map((reason, idx) => (
                                      <Badge key={idx} variant="secondary" className="text-xs">
                                        {reason}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                                {report.description && (
                                  <div>
                                    <strong>Description:</strong>
                                    <p className="text-sm mt-1">{report.description}</p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={deletingIds.includes(`user:${item.id}`)}
                        onClick={() => handleDeleteReportedEntity(item.id, 'user')}
                      >
                        {deletingIds.includes(`user:${item.id}`) ? 'Deleting...' : 'Delete'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="employers">
          <Card>
            <CardHeader>
              <CardTitle>Reported Employers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {uniqueReported('employer').map((item) => (
                  <div key={item.id} className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">
                        {item.reportedInfo?.companyName ?? `Employer ${item.id}`}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {item.reportedInfo?.email ?? `ID: ${item.id}`}
                      </p>
                      {item.reportedInfo?.industry ? (
                        <p className="text-sm text-muted-foreground">{item.reportedInfo.industry}</p>
                      ) : null}
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.reports.length} report{item.reports.length > 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View Reports
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Reports for Employer {item.reportedInfo?.companyName ?? item.id}</DialogTitle>
                            <DialogDescription>
                              All reports submitted for this employer
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            {item.reports.map((report) => (
                              <div key={report._id} className="p-4 border rounded-lg">
                                <div className="flex justify-between items-start mb-2">
                                  <Badge variant="outline">
                                    {report.reportedByType} reported
                                  </Badge>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">
                                      {new Date(report.createdAt).toLocaleDateString()}
                                    </span>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      disabled={dismissingReports.includes(report._id)}
                                      onClick={() => handleDismissReport(report._id)}
                                      className="text-gray-400 hover:text-gray-200"
                                    >
                                      {dismissingReports.includes(report._id) ? 'Dismissing...' : 'Dismiss'}
                                    </Button>
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <strong>Reasons:</strong>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {report.reasons.map((reason, idx) => (
                                      <Badge key={idx} variant="secondary" className="text-xs">
                                        {reason}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                                {report.description && (
                                  <div>
                                    <strong>Description:</strong>
                                    <p className="text-sm mt-1">{report.description}</p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={deletingIds.includes(`employer:${item.id}`)}
                        onClick={() => handleDeleteReportedEntity(item.id, 'employer')}
                      >
                        {deletingIds.includes(`employer:${item.id}`) ? 'Deleting...' : 'Delete'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="jobs">
          <Card>
            <CardHeader>
              <CardTitle>Reported Jobs</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {uniqueReported('job').map((item) => (
                  <div key={item.id} className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between p-4 border rounded-lg">
                    <div>
                      <p className="font-medium">
                        {item.reportedInfo?.title ?? `Job ${item.id}`}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {item.reportedInfo?.company ?? item.reportedInfo?.location ?? `ID: ${item.id}`}
                      </p>
                      {item.reportedInfo?.location ? (
                        <p className="text-sm text-muted-foreground">{item.reportedInfo.location}</p>
                      ) : null}
                      <p className="text-sm text-muted-foreground mt-1">
                        {item.reports.length} report{item.reports.length > 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Dialog>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="w-4 h-4 mr-2" />
                            View Reports
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Reports for Job {item.reportedInfo?.title ?? item.id}</DialogTitle>
                            <DialogDescription>
                              All reports submitted for this job
                            </DialogDescription>
                          </DialogHeader>
                          <div className="space-y-4">
                            {item.reports.map((report) => (
                              <div key={report._id} className="p-4 border rounded-lg">
                                <div className="flex justify-between items-start mb-2">
                                  <Badge variant="outline">
                                    {report.reportedByType} reported
                                  </Badge>
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm text-muted-foreground">
                                      {new Date(report.createdAt).toLocaleDateString()}
                                    </span>
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      disabled={dismissingReports.includes(report._id)}
                                      onClick={() => handleDismissReport(report._id)}
                                      className="text-gray-400 hover:text-gray-200"
                                    >
                                      {dismissingReports.includes(report._id) ? 'Dismissing...' : 'Dismiss'}
                                    </Button>
                                  </div>
                                </div>
                                <div className="mb-2">
                                  <strong>Reasons:</strong>
                                  <div className="flex flex-wrap gap-1 mt-1">
                                    {report.reasons.map((reason, idx) => (
                                      <Badge key={idx} variant="secondary" className="text-xs">
                                        {reason}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                                {report.description && (
                                  <div>
                                    <strong>Description:</strong>
                                    <p className="text-sm mt-1">{report.description}</p>
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={deletingIds.includes(`job:${item.id}`)}
                        onClick={() => handleDeleteReportedEntity(item.id, 'job')}
                      >
                        {deletingIds.includes(`job:${item.id}`) ? 'Deleting...' : 'Delete'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}