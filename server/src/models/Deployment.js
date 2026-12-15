import mongoose from "mongoose";

const deploymentSchema = new mongoose.Schema({
  application: { type: mongoose.Schema.Types.ObjectId, ref: "Application", required: true },
  version: { type: String, required: true, trim: true, maxlength: 40 },
  environment: { type: String, enum: ["Development", "Staging", "Production"], required: true },
  status: { type: String, enum: ["Pending", "Successful", "Failed"], default: "Pending" },
  notes: { type: String, trim: true, maxlength: 300, default: "" }
}, { timestamps: true });

export default mongoose.model("Deployment", deploymentSchema);
