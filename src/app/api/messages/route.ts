import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Message from "@/models/Message";
import Job from "@/models/Job";
import Application from "@/models/Application";

export async function POST(req: Request) {
  try {
    await connectDB();

    const body = await req.json();
    const { senderId, receiverId, jobId, text } = body;

    if (!senderId || !receiverId || !jobId || !text) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    // Check that job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return NextResponse.json({ error: "Job not found" }, { status: 404 });
    }

    // Check there is an accepted application for this job between sender and receiver
    const appl = await Application.findOne({ jobId, userId: senderId, status: { $in: ["accepted", "pending", "applied"] } });
    const applReceiver = await Application.findOne({ jobId, userId: receiverId, status: { $in: ["accepted", "pending", "applied"] } });
    const isEmployerSender = job.employerId === senderId;
    const isEmployerReceiver = job.employerId === receiverId;

    if (!((appl && !isEmployerSender) || (applReceiver && !isEmployerReceiver) || isEmployerSender || isEmployerReceiver)) {
      return NextResponse.json({ error: "No confirmed engagement for this job" }, { status: 403 });
    }

    // Ensure accepted status in at least one direction
    const acceptedApplication = await Application.findOne({ jobId, userId: { $in: [senderId, receiverId] }, status: "accepted" });
    if (!acceptedApplication) {
      return NextResponse.json({ error: "Chat is only available after an accepted application" }, { status: 403 });
    }

    const message = await Message.create({ senderId, receiverId, jobId, text });
    return NextResponse.json(message, { status: 201 });
  } catch (error) {
    console.error("POST /api/messages error", error);
    return NextResponse.json({ error: "Failed to send message" }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    await connectDB();

    const url = new URL(req.url);
    const jobId = url.searchParams.get("jobId");
    const userId = url.searchParams.get("userId");
    const receiverId = url.searchParams.get("receiverId");

    if (!jobId || !userId || !receiverId) {
      return NextResponse.json({ error: "jobId, userId, and receiverId required" }, { status: 400 });
    }

    const application = await Application.findOne({ jobId, userId, status: "accepted" });
    const job = await Job.findById(jobId);

    if (!job || !application) {
      return NextResponse.json({ error: "Chat not available" }, { status: 403 });
    }

    // If user is employer, allow also; check job.employerId
    const isEmployer = job.employerId === userId;
    if (!isEmployer && application.userId !== userId) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    // Filter messages for ONLY this conversation pair (not all chats on the job)
    const messages = await Message.find({
      jobId,
      $or: [
        { senderId: userId, receiverId: receiverId },
        { senderId: receiverId, receiverId: userId }
      ]
    })
      .sort({ createdAt: 1 })
      .lean();

    return NextResponse.json(messages);
  } catch (error) {
    console.error("GET /api/messages error", error);
    return NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
  }
}
