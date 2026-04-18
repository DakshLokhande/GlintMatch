import mongoose, { Schema, models } from "mongoose";

const EmployerSchema = new Schema(
  {
    employerId: { type: String, required: true, unique: true, index: true },
    name: String,
    email: { type: String, required: true, unique: true },
    password: String,
    company: String,

    companyName: String,
    recruiterName: String,
    companyDescription: String,
    industry: String,
    location: String,
    website: String,
    hiringRoles: { type: [String], default: [] },
    companySize: String,
    profileImage: String,

    profileComplete: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default models.Employer || mongoose.model("Employer", EmployerSchema);
