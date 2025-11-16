import mongoose, { InferSchemaType } from "mongoose";

export const settingsSchema = new mongoose.Schema({
  key: {
    type: String,
    required: true,
    unique: true,
  },
  value: {
    type: mongoose.Schema.Types.Mixed,
    required: true,
  },
  type: {
    type: String,
    enum: ["string", "number", "boolean", "object"],
    required: true,
  },
  description: String,
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Обновляем updatedAt при сохранении
settingsSchema.pre("save", function (next) {
  this.updatedAt = new Date();
  next();
});

export type SettingsSchema = InferSchemaType<typeof settingsSchema>;

export const Setting = mongoose.model("settings", settingsSchema);
