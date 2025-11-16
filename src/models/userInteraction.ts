import mongoose, { InferSchemaType } from "mongoose";

export enum InteractionType {
  SCENE_VIEW = "scene_view",
  REMINDER_SENT = "reminder_sent",
  REMINDER_READ = "reminder_read",
}

const sceneButtonSchema = new mongoose.Schema({
  text: { type: String, required: true },
  targetSceneId: { type: String, required: true },
});

export const userInteractionSchema = new mongoose.Schema(
  {
    chatId: { type: Number, required: true, index: true },
    username: { type: String, required: false },
    type: { type: String, enum: Object.values(InteractionType), required: true, index: true },
    // Для сцен
    sceneId: { type: String, required: false },
    sceneText: { type: String, required: false },
    sceneButtons: {
      type: [sceneButtonSchema],
      required: false,
    },
    previousSceneId: { type: String, required: false },
    clickedAt: { type: Date, required: false },
    // Для напоминаний
    scheduledMessageId: { type: String, required: false },
    reminderText: { type: String, required: false },
    sentAt: { type: Date, required: false },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date, required: false },
  },
  { timestamps: true }
);

export type UserInteractionSchema = InferSchemaType<typeof userInteractionSchema>;

export const UserInteraction = mongoose.model("userInteraction", userInteractionSchema);

