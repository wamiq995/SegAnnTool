import { Schema, model, Types } from "mongoose";

const ProjectSchema = new Schema({
  name: { type: String, required: true },
  description: { type: String, default: "" },
  owner: { type: Types.ObjectId, ref: "User", default: null },
  status: { type: String, enum: ["created","in_progress","completed","archived"], default: "created" },
  settings: { type: Schema.Types.Mixed, default: {} }
}, { timestamps: true });

export default model("Project", ProjectSchema);
