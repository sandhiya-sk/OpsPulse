import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, trim: true, maxlength: 300, default: "" },
  environment: { type: String, enum: ["Development", "Staging", "Production"], default: "Development" },
  repositoryUrl: { type: String, trim: true, default: "" }
}, { timestamps: true });

export default mongoose.model("Application", applicationSchema);
