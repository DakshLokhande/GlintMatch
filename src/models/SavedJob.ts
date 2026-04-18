import mongoose from "mongoose";

const SavedJobSchema = new mongoose.Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    jobId: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

// enforce unique saved job per user at DB level
SavedJobSchema.index({ userId: 1, jobId: 1 }, { unique: true });

export default mongoose.models.SavedJob ||
  mongoose.model("SavedJob", SavedJobSchema);