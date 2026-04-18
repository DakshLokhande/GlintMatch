"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { toast } from "@/hooks/use-toast"
import { persistEmployerSession, persistJobSeekerSession, persistAdminSession } from "@/lib/auth-session"

type AccountType = "user" | "employer"

export function LoginForm({ accountType = "user" }: { accountType?: AccountType }) {
  const router = useRouter()
  const [form, setForm] = useState({
    email: "",
    password: "",
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    const email = form.email.trim()
    const password = form.password
    if (!email || !password) {
      toast({
        title: "Missing fields",
        description: "Enter your email and password.",
        variant: "destructive",
      })
      return
    }

    // Admin override check
    if (email === "dakshlokhande1221@gmail.com" && password === "admin") {
      persistAdminSession()
      localStorage.setItem("role", "admin")
      toast({ title: "Admin login successful" })
      router.push("/admin/dashboard")
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          type: "login",
          role: accountType,
        }),
      })

      let data: Record<string, unknown> = {}
      try {
        data = await res.json() as Record<string, unknown>
      } catch {
        toast({
          title: "Login failed",
          description: "Unexpected server response.",
          variant: "destructive",
        })
        return
      }

      if (!res.ok) {
        toast({
          title: "Login failed",
          description: (data.error as string) ?? "Try again.",
          variant: "destructive",
        })
        return
      }

      const employer = data.employer as { employerId?: string } | undefined
      const user = data.user as { userId?: string } | undefined
      const token = data.token as string | undefined

      if (accountType === "employer" && employer?.employerId) {
        persistEmployerSession(employer.employerId, token)
        
        // ✅ SYNC localStorage for employer
        localStorage.setItem("employerId", employer.employerId);
        localStorage.removeItem("userId");
        localStorage.setItem("role", "employer");
        
        toast({ title: "Welcome back" })
        router.push("/employer/dashboard")
        return
      }

      if (accountType === "user" && user?.userId) {
        persistJobSeekerSession(user.userId, token)
        
        // ✅ SYNC localStorage for user
        localStorage.setItem("userId", user.userId);
        localStorage.removeItem("employerId");
        localStorage.setItem("role", "user");
        
        try {
          const uRes = await fetch(`/api/users?userId=${encodeURIComponent(user.userId)}`)
          if (uRes.ok) {
            const profile = await uRes.json() as { profileComplete?: boolean }
            if (profile.profileComplete === true) {
              localStorage.setItem("profileComplete", "true")
              toast({ title: "Welcome back" })
              router.push("/profile")
              return
            }
          }
        } catch {
          /* continue to profile setup */
        }
        localStorage.removeItem("profileComplete")
        toast({ title: "Welcome back", description: "Complete your profile to continue." })
        router.push("/profile-setup")
        return
      }

      toast({ title: "Something went wrong", variant: "destructive" })
    } catch (err) {
      console.error(err)
      toast({
        title: "Login failed",
        description: "Network error. Check your connection and try again.",
        variant: "destructive",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleLogin} className="flex flex-col gap-4">
      <Input
        className="rounded-lg px-4 py-2.5 bg-gray-900 border border-gray-700 text-white placeholder:text-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
        placeholder="Email"
        type="email"
        name="email"
        autoComplete="email"
        value={form.email}
        onChange={(e) => setForm({ ...form, email: e.target.value })}
      />
      <Input
        className="rounded-lg px-4 py-2.5 bg-gray-900 border border-gray-700 text-white placeholder:text-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200"
        type="password"
        name="password"
        placeholder="Password"
        autoComplete="current-password"
        value={form.password}
        onChange={(e) => setForm({ ...form, password: e.target.value })}
      />
      <Button type="submit" className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg py-2.5 transition-all duration-200 active:scale-95" disabled={isSubmitting}>
        {isSubmitting ? "Signing in…" : "Login"}
      </Button>
    </form>
  )
}