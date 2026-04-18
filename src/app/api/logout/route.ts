import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/welcome", req.url), {
    status: 302,
  });

  res.cookies.set("gm_userId", "", {
    path: "/",
    maxAge: 0,
  });

  res.cookies.set("gm_role", "", {
    path: "/",
    maxAge: 0,
  });

  return res;
}

export async function GET() {
  return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
}