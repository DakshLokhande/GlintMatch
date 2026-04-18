import mongoose, { Schema, models } from "mongoose";

const ReportSchema = new Schema(
  {
    reportedBy: { type: String, required: true }, // userId or employerId
    reportedByType: { type: String, enum: ['user', 'employer'], required: true },
    reportedType: { type: String, enum: ['user', 'employer', 'job'], required: true },
    reportedId: { type: String, required: true }, // the id of the reported entity
    reasons: [{ type: String, required: true }],
    description: String,
    status: { type: String, enum: ['pending', 'reviewed', 'resolved'], default: 'pending' },
  },
  { timestamps: true }
);

export default models.Report || mongoose.model("Report", ReportSchema);