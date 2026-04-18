import { PreferencesForm } from "@/components/preferences-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function PreferencesPage() {
    return (
        <div className="mx-auto max-w-5xl lg:max-w-6xl px-4 md:px-6 lg:px-8 py-6 md:py-8 lg:py-10">
            <Card className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="text-3xl md:text-4xl font-headline font-bold tracking-tight">Your Job Preferences</CardTitle>
                    <CardDescription className="text-gray-400">
                        Customize your job preferences to find the perfect opportunities. Your preferences are used to filter the jobs you discover.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <PreferencesForm />
                </CardContent>
            </Card>
        </div>
    );
}
