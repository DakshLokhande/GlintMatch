import mongoose, { Schema, models } from "mongoose";

const JobSchema = new Schema(
  {
    employerId: { type: String, index: true },
    title: String,
    company: String,
    location: String,
    salaryRange: String,
    type: String,
    industry: String,
    workMode: String,
    description: String,
    requirements: [String],

    // ✅ NEW
    image: String,
  },
  { timestamps: true }
);

export default models.Job || mongoose.model("Job", JobSchema);