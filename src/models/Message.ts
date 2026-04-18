import mongoose, { Schema, models } from "mongoose";

const MessageSchema = new Schema(
  {
    senderId: { type: String, required: true },
    receiverId: { type: String, required: true },
    jobId: { type: String, required: true },
    text: { type: String, required: true },
  },
  { timestamps: true }
);

export default models.Message || mongoose.model("Message", MessageSchema);