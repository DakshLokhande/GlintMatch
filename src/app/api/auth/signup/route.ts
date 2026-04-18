import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";

export async function POST(req: Request) {
  await connectDB();

  const body = await req.json();
  const { name, email, password } = body;

  const existing = await User.findOne({ email });

  if (existing) {
    return NextResponse.json({ error: "User already exists" }, { status: 400 });
  }

  const user = await User.create({
    userId: crypto.randomUUID(),
    name,
    email,
    password,
  });

  return NextResponse.json(user);
}