import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function WelcomePage() {
  return (
    <div className="min-h-[calc(100vh-8rem)] flex flex-col items-center justify-center bg-gradient-to-b from-black/50 to-black text-foreground py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-12 text-center">
        <div className="space-y-3">
          <h1 className="text-4xl md:text-5xl font-headline font-bold tracking-tight">GlintMatch</h1>
          <p className="text-lg text-gray-400">Find your perfect job match, Tinder-style.</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 text-left">
          <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm hover:border-white/20 transition-all duration-200 p-8 space-y-4">
            <h2 className="font-semibold text-xl text-white">For Job Seekers</h2>
            <p className="text-sm text-gray-400">Discover amazing roles, save jobs you love, and apply instantly.</p>
            <div className="space-y-3 pt-2">
              <Button asChild className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-200 active:scale-95">
                <Link href="/login?as=user">Login</Link>
              </Button>
              <Button asChild className="w-full border border-gray-600 text-gray-300 hover:bg-gray-800/50 rounded-lg transition-all duration-200">
                <Link href="/signup?as=user">Create Account</Link>
              </Button>
            </div>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm hover:border-white/20 transition-all duration-200 p-8 space-y-4">
            <h2 className="font-semibold text-xl text-white">For Employers</h2>
            <p className="text-sm text-gray-400">Post jobs, find top talent, and hire the right fit.</p>
            <div className="space-y-3 pt-2">
              <Button asChild className="w-full bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-all duration-200 active:scale-95">
                <Link href="/login?as=employer">Login</Link>
              </Button>
              <Button asChild className="w-full border border-gray-600 text-gray-300 hover:bg-gray-800/50 rounded-lg transition-all duration-200">
                <Link href="/signup?as=employer">Create Account</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
