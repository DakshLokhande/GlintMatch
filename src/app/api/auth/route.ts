import { randomUUID } from "crypto";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Employer from "@/models/Employer";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET ?? "SECRET_KEY";

function sanitizeUser(doc: { toObject: () => Record<string, unknown> }) {
  const o = doc.toObject();
  delete o.password;
  return o;
}

function sanitizeEmployer(doc: { toObject: () => Record<string, unknown> }) {
  const o = doc.toObject();
  delete o.password;
  return o;
}

export async function POST(req: Request) {
  const body = await req.json();
  const { name, email, password, type, role: roleRaw } = body;
  const role = roleRaw === "employer" ? "employer" : "user";

  if (!email || !password || !type) {
    return Response.json({ error: "Missing required fields" }, { status: 400 });
  }

  await connectDB();

  if (type === "signup") {
    if (role === "employer") {
      const existing = await Employer.findOne({ email });
      if (existing) {
        return Response.json({ error: "Employer already exists" }, { status: 400 });
      }
      const hashedPassword = await bcrypt.hash(password, 10);
      const employer = await Employer.create({
        employerId: randomUUID(),
        name: name ?? "",
        email,
        password: hashedPassword,
      });
      const token = jwt.sign(
        { employerId: employer.employerId, role: "employer" },
        JWT_SECRET
      );
      return Response.json(
        { token, ...sanitizeEmployer(employer) },
        { status: 201 }
      );
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return Response.json({ error: "User already exists" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      userId: randomUUID(),
      name: name ?? "",
      email,
      password: hashedPassword,
      profileComplete: false,
    });
    const token = jwt.sign({ userId: user.userId, role: "user" }, JWT_SECRET);
    return Response.json({ token, ...sanitizeUser(user) }, { status: 201 });
  }

  if (type === "login") {
    if (role === "employer") {
      const employer = await Employer.findOne({ email });
      if (!employer) {
        return Response.json({ error: "User not found" }, { status: 404 });
      }
      const isMatch = await bcrypt.compare(password, employer.password ?? "");
      if (!isMatch) {
        return Response.json({ error: "Wrong password" }, { status: 400 });
      }
      if (!employer.employerId) {
        employer.employerId = randomUUID();
        await employer.save();
      }
      const token = jwt.sign(
        { employerId: employer.employerId, role: "employer" },
        JWT_SECRET
      );
      return Response.json({
        token,
        employer: sanitizeEmployer(employer),
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return Response.json({ error: "User not found" }, { status: 404 });
    }
    const isMatch = await bcrypt.compare(password, user.password ?? "");
    if (!isMatch) {
      return Response.json({ error: "Wrong password" }, { status: 400 });
    }
    if (!user.userId) {
      user.userId = randomUUID();
      await user.save();
    }
    const token = jwt.sign({ userId: user.userId, role: "user" }, JWT_SECRET);
    return Response.json({
      token,
      user: sanitizeUser(user),
    });
  }

  return Response.json({ error: "Invalid type" }, { status: 400 });
}
