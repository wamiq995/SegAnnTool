import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bodyParser from "body-parser";
import cors from "cors";
import projectRoutes from "./routes/projectRoutes";
import annotationRoutes from "./routes/annotationRoutes";
import path from "path";

dotenv.config();
const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: "15mb" }));

// static serve uploaded files
const uploadDir = process.env.UPLOAD_DIR || "uploads";
app.use('/uploads', express.static(path.join(process.cwd(), uploadDir)));

app.get("/", (_req, res) => res.json({ ok: true, service: "SegAnnTool Assignment" }));

app.use("/api/projects", projectRoutes);
app.use("/api/annotations", annotationRoutes);

const mongoUri = process.env.MONGODB_URI; //|| "mongodb://localhost:27017/seganno";
const port = process.env.PORT ? Number(process.env.PORT) : 3000;

mongoose.connect(mongoUri)
  .then(() => {
    console.log("Connected to MongoDB");
    app.listen(port, () => console.log(`Server listening on ${port}`));
  })
  .catch(err => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });
