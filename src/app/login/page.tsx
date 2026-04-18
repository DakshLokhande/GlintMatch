import { LoginForm } from "@/components/login-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ as?: string }>;
}) {
  const sp = await searchParams;
  const accountType = sp.as === "employer" ? "employer" : "user";

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full rounded-lg border border-border bg-card p-8 shadow-sm space-y-6">
        <h2 className="text-center text-3xl font-headline font-bold text-foreground">
          Sign in to your account
        </h2>
        <LoginForm accountType={accountType} />
      </div>
    </div>
  );
}
