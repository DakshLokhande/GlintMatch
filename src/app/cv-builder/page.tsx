import { CvBuilderForm } from "@/components/cv-builder-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

export default function CVBuilderPage() {
    return (
        <div className="container mx-auto py-12 px-4 sm:px-6 lg:px-8">
            <Card className="max-w-4xl mx-auto">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Sparkles className="h-8 w-8 text-primary"/>
                        <CardTitle className="text-3xl font-headline">AI CV Builder</CardTitle>
                    </div>
                    <CardDescription>
                        Fill out the sections below, and our AI will craft a professional, ATS-friendly CV for you.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <CvBuilderForm />
                </CardContent>
            </Card>
        </div>
    );
}
