import { Schema, model, Types } from "mongoose";

const ImageSchema = new Schema({
  project: { type: Types.ObjectId, ref: "Project", required: true },
  filename: { type: String, required: true },
  origin_url: { type: String, default: null },
  storage_uri: { type: String, default: null },
  width: { type: Number, required: true },
  height: { type: Number, required: true },
  metadata: { type: Schema.Types.Mixed, default: {} }
}, { timestamps: true });

export default model("Image", ImageSchema);
