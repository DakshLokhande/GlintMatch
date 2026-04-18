
'use client';

import { useState, useMemo } from 'react';
import type { Application, User, Badge } from '@/lib/mock-data';
import { mockBadges } from '@/lib/mock-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Users, FileText, SlidersHorizontal, Frown } from 'lucide-react';
import { Separator } from '../ui/separator';
import { BadgeIcon } from '../icons/badge-icon';
import { ReportDialog } from '../report-dialog';

interface ApplicantListProps {
    applications: Application[];
    users: User[];
}

export function ApplicantList({ applications, users }: ApplicantListProps) {
    const [minScore, setMinScore] = useState(0);
    const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

    const usersById = useMemo(() => {
        return users.reduce((acc, user) => {
            acc[user.id] = user;
            return acc;
        }, {} as Record<string, User>);
    }, [users]);

    const badgesById = useMemo(() => {
        return mockBadges.reduce((acc, badge) => {
            acc[badge.id] = badge;
            return acc;
        }, {} as Record<string, Badge>);
    }, []);
    
    const filteredAndSortedApplications = useMemo(() => {
        return applications
            .filter(app => app.matchScore >= minScore)
            .sort((a, b) => {
                if (sortOrder === 'desc') {
                    return b.matchScore - a.matchScore;
                }
                return a.matchScore - b.matchScore;
            });
    }, [applications, minScore, sortOrder]);

    async function updateStatus(applicationId: string, status: 'accepted' | 'rejected') {
        await fetch('/api/applications', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ applicationId, status }),
        });

        window.location.reload();
    }

    const NoApplicants = ({ isFilterActive }: { isFilterActive: boolean }) => (
        <div className="text-center py-16 flex flex-col items-center justify-center">
            <Frown className="h-12 w-12 text-muted-foreground/50 mb-4" />
            <h3 className="text-xl font-semibold text-foreground">
                {isFilterActive ? "No Applicants Match Filters" : "No Applicants Yet"}
            </h3>
            <p className="text-muted-foreground mt-2">
                {isFilterActive ? "Try adjusting your score filter." : "Check back later for new candidates."}
            </p>
        </div>
    );

    if (applications.length === 0) {
        return <NoApplicants isFilterActive={false} />;
    }

    return (
        <Card className="shadow-md">
            <CardHeader>
                <div className="flex justify-between items-start">
                    <div>
                        <CardTitle className="flex items-center gap-2">
                            <Users className="h-6 w-6" />
                            <span>Applicants ({filteredAndSortedApplications.length} / {applications.length})</span>
                        </CardTitle>
                        <CardDescription>Review candidates who have applied for this position.</CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <div className="flex flex-col md:flex-row gap-6 p-5 mb-6 border-2 border-primary/30 rounded-lg bg-primary/5 dark:bg-primary/10 items-center">
                    <div className="flex-1 w-full space-y-3">
                        <Label htmlFor="min-score-slider" className="flex items-center gap-2 font-semibold text-foreground">
                            <SlidersHorizontal className="h-4 w-4 text-primary" /> Minimum Match Score
                        </Label>
                        <div className="flex items-center gap-4">
                            <Slider
                                id="min-score-slider"
                                min={0}
                                max={100}
                                step={5}
                                value={[minScore]}
                                onValueChange={(value) => setMinScore(value[0])}
                                className="flex-grow"
                            />
                            <span className="font-bold text-primary w-12 text-center text-lg">{minScore}%</span>
                        </div>
                    </div>
                    <Separator orientation="vertical" className="hidden md:block h-16 self-center" />
                    <div className="w-full md:w-auto space-y-3">
                        <Label htmlFor="sort-order" className="font-semibold text-foreground">Sort By</Label>
                        <Select value={sortOrder} onValueChange={(value: 'desc' | 'asc') => setSortOrder(value)}>
                            <SelectTrigger id="sort-order" className="w-full md:w-[220px]">
                                <SelectValue placeholder="Sort by match score" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="desc">Match Score: High to Low</SelectItem>
                                <SelectItem value="asc">Match Score: Low to High</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                </div>

                {filteredAndSortedApplications.length > 0 ? (
                    <div className="space-y-4">
                        {filteredAndSortedApplications.map(app => {
                            const user = usersById[app.userId];
                            if (!user) return null;

                            const userBadges = (user.badgeIds || []).map(id => badgesById[id]).filter(Boolean);

                            return (
                                <Card key={app.id} className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 transition-all hover:shadow-lg border-l-4 border-l-primary bg-card/50 dark:bg-card/30 hover:bg-card">
                                    <div className="flex items-center gap-4 flex-1 w-full">
                                        <Avatar className="h-14 w-14 flex-shrink-0 ring-2 ring-primary/30">
                                            <AvatarImage src={user.avatar} alt={user.name} data-ai-hint="person face" />
                                            <AvatarFallback className="bg-primary/20 text-primary font-bold text-lg">{user.name.charAt(0)}</AvatarFallback>
                                        </Avatar>
                                        <div className="w-full overflow-hidden">
                                            <h3 className="font-bold text-xl text-foreground truncate">{user.name}</h3>
                                            <p className="text-xs font-semibold mt-1">
                                                Status: <span className={app.status.toLowerCase() === 'accepted' ? 'text-green-600 dark:text-green-400 font-bold' : app.status.toLowerCase() === 'rejected' ? 'text-red-600 dark:text-red-400 font-bold' : 'text-amber-600 dark:text-amber-400 font-bold'}>{app.status}</span>
                                            </p>
                                            {user.headline ? (
                                                <p className="text-sm text-foreground/85 truncate font-medium">{user.headline}</p>
                                            ) : null}
                                            {(user.college || user.degree) ? (
                                                <p className="text-xs text-foreground/80 truncate font-medium">
                                                    {[user.degree, user.college].filter(Boolean).join(' · ')}
                                                </p>
                                            ) : null}
                                            {user.email ? (
                                                <p className="text-xs text-foreground/75 truncate font-medium">{user.email}</p>
                                            ) : null}
                                            <div className="flex items-center gap-3 mt-3">
                                                <Progress value={app.matchScore} className="w-full h-2.5 bg-slate-300 dark:bg-slate-600" aria-label={`Match score: ${app.matchScore}%`} />
                                                <span className="text-sm font-bold text-primary w-12 text-right">{app.matchScore}%</span>
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex-shrink-0 w-full sm:w-auto flex flex-col items-start sm:items-end gap-3">
                                        <div className="flex flex-wrap gap-2 justify-start sm:justify-end">
                                            {userBadges.map(badge => (
                                                <BadgeIcon key={badge.id} badge={badge} />
                                            ))}
                                        </div>
                                        <Button 
                                            size="sm" 
                                            className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-all active:scale-95 hover:shadow-md"
                                            onClick={() => window.location.href = `/profile?uid=${user.id}`}
                                        >
                                            View Profile
                                        </Button>

                                        {user.cvUrl ? (
                                            <Button variant="outline" size="sm" className="w-full sm:w-auto border-primary text-primary hover:bg-primary/10 transition-all active:scale-95 hover:shadow-md" asChild>
                                                <a href={user.cvUrl} target="_blank" rel="noopener noreferrer">
                                                    <FileText className="mr-2 h-4 w-4" /> View CV
                                                </a>
                                            </Button>
                                        ) : (
                                            <Button variant="outline" size="sm" className="w-full sm:w-auto" disabled>
                                                <FileText className="mr-2 h-4 w-4" /> No CV
                                            </Button>
                                        )}

                                        <ReportDialog reportedType="user" reportedId={user.id} />

                                        {app.status === 'Pending' && (
                                            <div className="flex gap-2 mt-1 w-full sm:w-auto">
                                                <Button size="sm" className="flex-1 sm:flex-none bg-green-600 hover:bg-green-700 text-white font-semibold transition-all active:scale-95 hover:shadow-md" onClick={() => updateStatus(app.id, 'accepted')}>
                                                    Accept
                                                </Button>
                                                <Button size="sm" variant="destructive" className="flex-1 sm:flex-none transition-all active:scale-95 hover:shadow-md" onClick={() => updateStatus(app.id, 'rejected')}>
                                                    Reject
                                                </Button>
                                            </div>
                                        )}

                                        {app.status.toLowerCase() === 'accepted' && (
                                            <Button size="sm" className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all active:scale-95 hover:shadow-md" onClick={() => window.location.href = `/employer/selected-applicants` }>
                                                Chat
                                            </Button>
                                        )}
                                    </div>
                                </Card>
                            )
                        })}
                    </div>
                ) : (
                    <NoApplicants isFilterActive={true} />
                )}
            </CardContent>
        </Card>
    );
}
