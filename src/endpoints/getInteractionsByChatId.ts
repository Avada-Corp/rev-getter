import { Request, Response } from "express";
import { UserInteraction } from "../models/userInteraction";
import { ResponseGetter } from "../shared/interfaces";

export async function getInteractionsByChatId(req: Request, res: ResponseGetter): Promise<void> {
  try {
    const chatId = req.params.chatId || req.body.chatId;

    if (!chatId) {
      res.send({
        status: false,
        errors: ["chatId обязателен"],
      });
      return;
    }

    const chatIdNumber = Number(chatId);
    if (isNaN(chatIdNumber)) {
      res.send({
        status: false,
        errors: ["chatId должен быть числом"],
      });
      return;
    }

    const interactions = await UserInteraction.find({ chatId: chatIdNumber })
      .sort({ createdAt: -1 })
      .lean();

    res.send({
      status: true,
      data: interactions,
    });
  } catch (error: any) {
    console.error("getInteractionsByChatId error:", error.message);
    res.send({
      status: false,
      errors: [error.message || "Ошибка при получении истории взаимодействий"],
    });
  }
}

