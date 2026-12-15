import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDB } from "./config/db.js";
import applications from "./routes/applications.js";
import deployments from "./routes/deployments.js";
import incidents from "./routes/incidents.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));
app.get("/api/health", (req, res) => res.json({ status: "ok", service: "OpsPulse API" }));
app.use("/api/applications", applications);
app.use("/api/deployments", deployments);
app.use("/api/incidents", incidents);
app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;
connectDB().then(() => app.listen(port, () => console.log(`OpsPulse API running on port ${port}`)))
  .catch(error => { console.error("Startup failed:", error.message); process.exit(1); });
