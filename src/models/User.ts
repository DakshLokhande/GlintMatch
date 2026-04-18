import mongoose, { Schema, models } from "mongoose";

const UserSchema = new Schema(
  {
    userId: { type: String, required: true, unique: true, index: true },
    name: String,
    email: String,
    password: String,

    headline: String,
    college: String,
    degree: String,
    year: String,

    skills: { type: [String], default: [] },
    experience: String,
    achievements: String,

    radius: { type: Number, default: undefined },
    cvText: String,
    cvUrl: String,

    profileImage: String,
    certificateUrls: { type: [String], default: [] },

    github: String,
    linkedin: String,
    portfolio: String,
    industry: String,

    /** Set true after job seeker completes onboarding profile (saved in DB). */
    profileComplete: { type: Boolean, default: false },

    // ✅ NEW: Resume matching fields
    resumeText: String,
    extractedSkills: { type: [String], default: [] },
  },
  { timestamps: true }
);

export default models.User || mongoose.model("User", UserSchema);
