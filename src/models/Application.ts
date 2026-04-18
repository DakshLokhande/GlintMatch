import mongoose, { Schema, models } from "mongoose";

const ApplicationSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    jobId: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "accepted", "rejected", "applied"],
      default: "pending",
    },
  },
  {
    timestamps: true,
  }
);

export default models.Application || mongoose.model("Application", ApplicationSchema);