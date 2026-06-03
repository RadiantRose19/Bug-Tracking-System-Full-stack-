import mongoose from "mongoose";

const issueSchema = new mongoose.Schema(
  {
    issueId: {
      type: String,
      unique: true,
      required: true,
      sparse: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: false,
      trim: true,
    },
    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true,
    },
    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    priority: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      required: true,
      lowercase: true,
    },
    severity: {
      type: String,
      enum: ["minor", "major", "critical"],
      required: true,
      lowercase: true,
    },
    status: {
      type: String,
      enum: ["open", "in-progress", "testing", "resolved", "closed"],
      default: "open",
      lowercase: true,
      index: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Issue", issueSchema);
