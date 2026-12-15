import mongoose from "mongoose";

const incidentSchema = new mongoose.Schema({
  application: { type: mongoose.Schema.Types.ObjectId, ref: "Application", required: true },
  title: { type: String, required: true, trim: true, maxlength: 120 },
  description: { type: String, trim: true, maxlength: 500, default: "" },
  severity: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
  status: { type: String, enum: ["Open", "Investigating", "Resolved"], default: "Open" }
}, { timestamps: true });

export default mongoose.model("Incident", incidentSchema);
