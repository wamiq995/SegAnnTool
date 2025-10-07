import { Schema, model, Types } from "mongoose";

const PointSchema = new Schema({ x: Number, y: Number }, { _id: false });
const PolygonSchema = new Schema({ points: { type: [PointSchema], required: true } }, { _id: false });

const MaskSchema = new Schema({
  type: { type: String, enum: ["polygon","rle","bitmap"], required: true },
  polygons: { type: [PolygonSchema], required: function(this: any) { return this.type === "polygon"; } },
  counts: { type: [Number], required: function(this: any) { return this.type === "rle"; } },
  size: { type: [Number], required: function(this: any) { return this.type === "rle"; } },
  uri: { type: String, required: function(this: any) { return this.type === "bitmap"; } }
}, { _id: false });

const AnnotationSchema = new Schema({
  image: { type: Types.ObjectId, ref: "Image", required: true },
  project: { type: Types.ObjectId, ref: "Project", required: true },
  //annotator: { type: Types.ObjectId, ref: "User", default: null },
  //annotator: { type: Schema.Types.ObjectId, ref: 'User', required: false },
  annotator: { type: String, required: false },
  label: { type: String, required: true, index: true },
  mask: { type: MaskSchema, required: true },
  bbox: { type: [Number], default: null },
  area_pixels: { type: Number, required: true, index: true },
  mask_format: { type: String, enum: ["polygon","rle","bitmap"], required: true },
  confidence: { type: Number, default: null },
  review_status: { type: String, enum: ["pending","accepted","rejected"], default: "pending" },
  tags: { type: [String], default: [] }
}, { timestamps: true });

AnnotationSchema.index({ image: 1 });
AnnotationSchema.index({ annotator: 1 });

export default model("Annotation", AnnotationSchema);
