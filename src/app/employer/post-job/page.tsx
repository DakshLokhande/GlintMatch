import { JobPostingForm } from "@/components/employer/job-posting-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase } from "lucide-react";

export default function PostJobPage() {
    return (
        <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <Card className="max-w-4xl mx-auto">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Briefcase className="h-8 w-8 text-primary"/>
                        <CardTitle className="text-3xl font-headline">Create a New Job Posting</CardTitle>
                    </div>
                    <CardDescription>
                        Fill in the details below to find your next great hire. Your job will be visible to thousands of candidates on GlintMatch.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <JobPostingForm />
                </CardContent>
            </Card>
        </div>
    );
}
