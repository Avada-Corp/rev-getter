import mongoose, { InferSchemaType } from "mongoose";

const reminderButtonSchema = new mongoose.Schema({
  text: { type: String, required: true },
  action: { type: String, required: true },
  url: { type: String, required: false },
});

const reminderSchema = new mongoose.Schema({
  timer: { type: Number, required: true },
  text: { type: String, required: true },
  buttons: {
    type: [reminderButtonSchema],
    default: [],
  },
});

const welcomeButtonSchema = new mongoose.Schema({
  text: { type: String, required: true },
  targetSceneId: { type: String, required: true },
  action: { type: String, required: false },
});

export const sceneSchema = new mongoose.Schema(
  {
    sceneId: { type: String, required: true, unique: true, index: true },
    welcomeText: { type: String, required: true },
    welcomeButtons: {
      type: [welcomeButtonSchema],
      default: [],
    },
    reminders: {
      type: [reminderSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export type SceneSchema = InferSchemaType<typeof sceneSchema>;

export const Scene = mongoose.model("scenes", sceneSchema);

