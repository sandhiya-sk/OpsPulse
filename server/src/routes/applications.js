import { Router } from "express";
import Application from "../models/Application.js";
const router = Router();

router.get("/", async (req, res, next) => {
  try { res.json(await Application.find().sort({ createdAt: -1 })); } catch (e) { next(e); }
});
router.post("/", async (req, res, next) => {
  try {
    const { name, description, environment, repositoryUrl } = req.body;
    if (!name?.trim()) return res.status(400).json({ message: "Application name is required" });
    res.status(201).json(await Application.create({ name, description, environment, repositoryUrl }));
  } catch (e) { next(e); }
});
router.get("/:id", async (req, res, next) => {
  try {
    const item = await Application.findById(req.params.id);
    if (!item) return res.status(404).json({ message: "Application not found" });
    res.json(item);
  } catch (e) { next(e); }
});
router.patch("/:id", async (req, res, next) => {
  try {
    const item = await Application.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ message: "Application not found" });
    res.json(item);
  } catch (e) { next(e); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    const item = await Application.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Application not found" });
    res.json({ message: "Application deleted" });
  } catch (e) { next(e); }
});
export default router;
