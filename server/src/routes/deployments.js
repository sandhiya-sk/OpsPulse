import { Router } from "express";
import mongoose from "mongoose";
import Deployment from "../models/Deployment.js";
import Application from "../models/Application.js";
const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    res.json(await Deployment.find(filter).populate("application", "name").sort({ createdAt: -1 }));
  } catch (e) { next(e); }
});
router.post("/", async (req, res, next) => {
  try {
    const { application, version, environment, status, notes } = req.body;
    if (!application || !version?.trim() || !environment) return res.status(400).json({ message: "Application, version and environment are required" });
    if (!await Application.exists({ _id: application })) return res.status(400).json({ message: "Select a valid application" });
    const item = await Deployment.create({ application, version, environment, status, notes });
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
    const item = await Deployment.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true }).populate("application", "name");
    if (!item) return res.status(404).json({ message: "Deployment not found" });
    res.json(item);
  } catch (e) { next(e); }
});
export default router;
