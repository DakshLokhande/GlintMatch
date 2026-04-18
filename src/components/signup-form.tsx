"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { toast } from "@/hooks/use-toast"
import { persistEmployerSession, persistJobSeekerSession } from "@/lib/auth-session"

type AccountType = "user" | "employer"

export function SignupForm({ accountType = "user" }: { accountType?: AccountType }) {
  const router = useRouter()
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  })

  const handleSubmit = async () => {
    const res = await fetch("/api/auth", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        ...form,
        type: "signup",
        role: accountType,
      }),
    })

    const data = await res.json()

    if (!res.ok) {
      toast({
        title: "Sign up failed",
        description: data.error ?? "Try again.",
        variant: "destructive",
      })
      return
    }

    if (accountType === "employer" && data.employerId) {
      persistEmployerSession(data.employerId, data.token)
      toast({ title: "Employer account created" })
      router.push("/employer/dashboard")
      return
    }

    if (accountType === "user" && data.userId) {
      persistJobSeekerSession(data.userId, data.token)
      localStorage.removeItem("profileComplete")
      toast({ title: "Account created", description: "Complete your profile next." })
      router.push("/profile-setup")
      return
    }

    toast({ title: "Something went wrong", variant: "destructive" })
  }

  return (
    <Card className="w-full max-w-sm rounded-xl border border-white/10 bg-white/5 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-headline font-semibold tracking-tight">Sign Up</CardTitle>
        <CardDescription className="text-gray-400">Create your account</CardDescription>
      </CardHeader>

      <CardContent className="grid gap-4">
        <Input className="rounded-lg px-4 py-2.5 bg-gray-900 border border-gray-700 text-white placeholder:text-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" placeholder="Full Name" onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <Input className="rounded-lg px-4 py-2.5 bg-gray-900 border border-gray-700 text-white placeholder:text-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" type="email" placeholder="Email" onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <Input className="rounded-lg px-4 py-2.5 bg-gray-900 border border-gray-700 text-white placeholder:text-gray-500 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200" type="password" placeholder="Password" onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <Button onClick={handleSubmit} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium rounded-lg py-2.5 transition-all duration-200 active:scale-95">Create account</Button>
      </CardContent>

      <CardFooter className="flex justify-center border-t border-white/5 bg-transparent">
        <span className="text-sm text-gray-400">Already have an account? <Link href={accountType === "employer" ? "/login?as=employer" : "/login?as=user"} className="text-purple-400 hover:text-purple-300 transition-colors">Login</Link></span>
      </CardFooter>
    </Card>
  )
}