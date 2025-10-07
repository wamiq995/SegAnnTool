import express from "express";
import Project from "../models/Project";
import Image from "../models/Image";
import Annotation from '../models/Annotation';
import mongoose from "mongoose";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = express.Router();

// multer setup
const uploadDir = process.env.UPLOAD_DIR || "uploads";
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, Date.now() + "-" + file.originalname)
});
const upload = multer({ storage });

// Create project
router.post("/", async (req, res) => {
  try {
    const { name, description, owner } = req.body;
    if (!name) return res.status(400).json({ message: "name required" });
    const p = new Project({ name, description, owner: owner && mongoose.isValidObjectId(owner) ? owner : undefined });
    await p.save();
    res.status(201).json(p);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "server error" });
  }
});

// Get project
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "invalid id" });
    const p = await Project.findById(id);
    if (!p) return res.status(404).json({ message: "not found" });
    res.json(p);
  } catch (err) {
    res.status(500).json({ message: "server error" });
  }
});

// Create a new annotation for an image
router.post('/projects/:projectId/images/:imageId/annotations', async (req, res) => {
  try {
    const { projectId, imageId } = req.params;
    const { mask, label, bbox } = req.body;

    // Optionally validate image exists
    const image = await Image.findById(imageId);
    if (!image) {
      return res.status(404).json({ message: 'Image not found' });
    }

    const annotation = new Annotation({
      image: imageId,
      project: projectId,
      mask,
      label,
      bbox
    });

    await annotation.save();
    res.status(201).json(annotation);
  } catch (error) {
    res.status(500).json({ message: "server error", error: String(error)  });
  }
});



// Get all projects
router.get('/projects', async (req, res) => {
  try {
    const projects = await Project.find();
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: "server error" });
  }
});


// Register/upload image for project
router.post("/:id/images", upload.single("file"), async (req, res) => {
  try {
    const projectId = req.params.id;
    const { filename, origin_url, width, height, metadata } = req.body;
    if (!mongoose.isValidObjectId(projectId)) return res.status(400).json({ message: "invalid project id" });

    if (!req.file && !filename) {
      return res.status(400).json({ message: "file or filename required" });
    }

    const fileNameStored = req.file ? req.file.filename : filename;
    const storageUri = req.file ? (process.env.BASE_URL ? process.env.BASE_URL + "/uploads/" + fileNameStored : "/uploads/" + fileNameStored) : null;

    const img = new Image({ project: projectId, filename: fileNameStored, origin_url: origin_url || null, storage_uri: storageUri, width: Number(width), height: Number(height), metadata: metadata ? JSON.parse(metadata) : {} });
    await img.save();
    res.status(201).json(img);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "server error", error: String(err) });
  }
});

// List images in project
router.get("/:id/images", async (req, res) => {
  try {
    const projectId = req.params.id;
    if (!mongoose.isValidObjectId(projectId)) return res.status(400).json({ message: "invalid project id" });
    const imgs = await Image.find({ project: projectId });
    res.json(imgs);
  } catch (err) {
    res.status(500).json({ message: "server error" });
  }
});

// Progress summary: annotated images / total images
router.get("/:id/progress", async (req, res) => {
  try {
    const projectId = req.params.id;
    if (!mongoose.isValidObjectId(projectId)) return res.status(400).json({ message: "invalid project id" });
    const totalImages = await Image.countDocuments({ project: projectId });
    // images with at least one annotation
    const annotatedImagesAgg = await Image.aggregate([
      { $match: { project: new mongoose.Types.ObjectId(projectId) } },
      {
        $lookup: {
          from: "annotations",
          localField: "_id",
          foreignField: "image",
          as: "annotations"
        }
      },
      { $project: { hasAnnotations: { $gt: [ { $size: "$annotations" }, 0 ] } } },
      { $match: { hasAnnotations: true } },
      { $count: "annotatedCount" }
    ]);
    const annotatedCount = annotatedImagesAgg[0]?.annotatedCount || 0;
    const percent = totalImages === 0 ? 0 : Math.round((annotatedCount / totalImages) * 100);
    res.json({ projectId, totalImages, annotatedCount, percent });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "server error" });
  }
});

export default router;
