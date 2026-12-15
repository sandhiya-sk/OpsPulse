import { Router } from "express";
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
    const item = await Incident.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate("application", "name");
    if (!item) return res.status(404).json({ message: "Incident not found" });
    res.json(item);
  } catch (e) { next(e); }
});
export default router;
