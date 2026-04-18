import { connectDB } from "@/lib/mongodb";
import Employer from "@/models/Employer";
import Job from "@/models/Job";

export async function GET(req: Request) {
  try {
    await connectDB();

    const employerId = new URL(req.url).searchParams.get("employerId");
    if (employerId) {
      const employer = await Employer.findOne({ employerId }).lean();
      if (!employer) {
        return Response.json({ error: "Employer not found" }, { status: 404 });
      }
      return Response.json(employer);
    }

    // Return all employers if no employerId specified
    const employers = await Employer.find().lean();
    return Response.json(employers);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to fetch employer" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    await connectDB();

    const data = await req.json();
    const employerId = data.employerId;

    if (!employerId) {
      return Response.json({ error: "employerId is required" }, { status: 400 });
    }

    const updateFields = {
      companyName: data.companyName || "",
      recruiterName: data.recruiterName || "",
      companyDescription: data.companyDescription || "",
      industry: data.industry || "",
      location: data.location || "",
      website: data.website || "",
      hiringRoles: Array.isArray(data.hiringRoles) ? data.hiringRoles : [],
      companySize: data.companySize || "",
      profileImage: data.profileImage || "",
      profileComplete: data.profileComplete ?? false,
    };

    const employer = await Employer.findOneAndUpdate(
      { employerId },
      { $set: updateFields },
      { new: true, upsert: true }
    ).lean();

    return Response.json(employer);
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to update employer" }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    await connectDB();
    const employerId = new URL(req.url).searchParams.get("employerId");

    if (!employerId) {
      return Response.json({ error: "employerId is required" }, { status: 400 });
    }

    const deleted = await Employer.findOneAndDelete({ employerId }).lean();
    if (!deleted) {
      return Response.json({ error: "Employer not found" }, { status: 404 });
    }

    await Job.deleteMany({ employerId });
    return Response.json({ success: true });
  } catch (error) {
    console.error(error);
    return Response.json({ error: "Failed to delete employer" }, { status: 500 });
  }
}