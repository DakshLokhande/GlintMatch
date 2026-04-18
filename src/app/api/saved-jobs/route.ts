import { connectDB } from "@/lib/mongodb";
import SavedJob from "@/models/SavedJob";

// ✅ SAVE JOB
export async function POST(req: Request) {
  try {
    const { userId, jobId } = await req.json();

    await connectDB();

    // prevent duplicate saves
    const existing = await SavedJob.findOne({ userId, jobId });

    if (existing) {
      return Response.json(existing);
    }

    const saved = await SavedJob.create({
      userId,
      jobId,
    });

    return Response.json(saved, { status: 201 });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to save job" },
      { status: 500 }
    );
  }
}

// ✅ GET SAVED JOBS
export async function GET() {
  try {
    await connectDB();

    const savedJobs = await SavedJob.find();

    return Response.json(savedJobs);
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to fetch saved jobs" },
      { status: 500 }
    );
  }
}

// ✅ DELETE SAVED JOB
export async function DELETE(req: Request) {
  try {
    const { userId, jobId } = await req.json();

    await connectDB();

    const deleted = await SavedJob.findOneAndDelete({ userId, jobId });

    if (!deleted) {
      return Response.json({ error: "Saved job not found" }, { status: 404 });
    }

    return Response.json({ message: "Saved job deleted" });
  } catch (error) {
    console.error(error);
    return Response.json(
      { error: "Failed to delete saved job" },
      { status: 500 }
    );
  }
}