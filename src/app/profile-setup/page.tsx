import { Suspense } from "react";
import { ProfileSetupStepper } from "@/components/profile-setup-form";
import { UserCheck } from "lucide-react";

export default function ProfileSetupPage() {
    return (
        <div className="container mx-auto py-8 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-center min-h-[calc(100vh-12rem)]">
            <div className="w-full max-w-2xl mx-auto">
                <div className="flex items-center gap-2 mb-4 justify-center">
                    <UserCheck className="h-8 w-8 text-primary"/>
                    <h1 className="text-3xl font-headline text-center text-foreground">Let's Build Your Profile</h1>
                </div>
                <p className="text-center text-muted-foreground mb-8">
                    Complete these steps to get personalized job matches. You can skip any step and come back later.
                </p>
                <Suspense fallback={<p className="text-center text-muted-foreground">Loading…</p>}>
                  <ProfileSetupStepper />
                </Suspense>
            </div>
        </div>
    );
}
