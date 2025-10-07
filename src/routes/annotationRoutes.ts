import express from "express";
import Annotation from "../models/Annotation";
import mongoose from "mongoose";
import { multiPolygonArea, rleArea } from "../utils/area";

const router = express.Router();

function computeAreaFromMask(mask: any): number {
  if (!mask || !mask.type) throw new Error("mask.type required");
  if (mask.type === "polygon") {
    if (!mask.polygons || !Array.isArray(mask.polygons)) throw new Error("polygons required");
    return multiPolygonArea(mask.polygons);
  } else if (mask.type === "rle") {
    if (!mask.counts || !Array.isArray(mask.counts)) throw new Error("counts required for rle");
    return rleArea(mask.counts);
  } else if (mask.type === "bitmap") {
    throw new Error("bitmap area calculation not supported server-side; include area_pixels in payload");
  } else {
    throw new Error("unknown mask type");
  }
}

// Create annotation
router.post("/", async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.image || !payload.project || !payload.label || !payload.mask) {
      return res.status(400).json({ message: "image, project, label and mask required" });
    }

    let area = payload.area_pixels;
    try {
      if (!area) {
        area = computeAreaFromMask(payload.mask);
      }
    } catch (err: any) {
      return res.status(400).json({ message: "Cannot compute area: " + err.message });
    }

    const ann = new Annotation({
      image: payload.image,
      project: payload.project,
      annotator: payload.annotator || null,
      label: payload.label,
      mask: payload.mask,
      bbox: payload.bbox || null,
      area_pixels: Math.round(area),
      mask_format: payload.mask.type,
      confidence: payload.confidence || null,
      tags: payload.tags || []
    });

    await ann.save();
    res.status(201).json(ann);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "server error", error: String(err) });
  }
});

// Get by id
router.get("/:id", async (req, res) => {
  try {
    const id = req.params.id;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "invalid id" });
    const ann = await Annotation.findById(id);
    if (!ann) return res.status(404).json({ message: "not found" });
    res.json(ann);
  } catch (err) {
    res.status(500).json({ message: "server error" });
  }
});

// Query
router.get("/", async (req, res) => {
  try {
    const { label, annotator, image, limit = 50, skip = 0 } = req.query;
    const filter: any = {};
    if (label) filter.label = label;
    if (annotator) filter.annotator = annotator;
    if (image) filter.image = image;
    const anns = await Annotation.find(filter).sort({ createdAt: -1 }).limit(Number(limit)).skip(Number(skip));
    res.json(anns);
  } catch (err) {
    res.status(500).json({ message: "server error" });
  }
});

// Rank (optimized)
router.get("/:id/rank", async (req, res) => {
  try {
    const id = req.params.id;
    const imageId = (req.query.imageId as string) || undefined;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "invalid annotation id" });
    const ann = await Annotation.findById(id);
    if (!ann) return res.status(404).json({ message: "annotation not found" });

    const imgIdToUse = imageId || ann.image?.toString();
    if (!imgIdToUse || !mongoose.isValidObjectId(imgIdToUse)) {
      return res.status(400).json({ message: "imageId required or annotation must reference image" });
    }

    const biggerCount = await Annotation.countDocuments({ image: imgIdToUse, area_pixels: { $gt: ann.area_pixels } });
    const total = await Annotation.countDocuments({ image: imgIdToUse });
    const rank = biggerCount + 1;

    res.json({
      annotationId: ann._id,
      imageId: imgIdToUse,
      rank,
      total,
      area_pixels: ann.area_pixels
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "server error" });
  }
});

export default router;
