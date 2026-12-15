import { Router } from "express";
import mongoose from "mongoose";
import Incident from "../models/Incident.js";
import Application from "../models/Application.js";
const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.severity) filter.severity = req.query.severity;
    res.json(await Incident.find(filter).populate("application", "name").sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});
router.post("/", async (req, res, next) => {
  try {
    const { application, title, description, severity } = req.body;
    if (!application || !title?.trim()) return res.status(400).json({ message: "Application and incident title are required" });
    if (!await Application.exists({ _id: application })) return res.status(400).json({ message: "Select a valid application" });
    const item = await Incident.create({ application, title, description, severity });
    res.status(201).json(await item.populate("application", "name"));
  } catch (e) { next(e); }
});
router.patch("/:id", async (req, res, next) => {
  try {
    if (Object.prototype.hasOwnProperty.call(req.body, "application")) {
      const { application } = req.body;
      if (typeof application !== "string" || !mongoose.isValidObjectId(application) || !/^[0-9a-fA-F]{24}$/.test(application)) {
        return res.status(400).json({ message: "Invalid application ID" });
      }
      if (!await Application.exists({ _id: application })) {
        return res.status(400).json({ message: "Application not found" });
      }
    }
    const item = await Incident.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate("application", "name");
    if (!item) return res.status(404).json({ message: "Incident not found" });
    res.json(item);
  } catch (e) { next(e); }
});
export default router;
