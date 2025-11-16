import { Request, Response } from "express";
import { UserInteraction } from "../models/userInteraction";
import { ResponseGetter } from "../shared/interfaces";

export async function getAllInteractions(req: Request, res: ResponseGetter): Promise<void> {
  try {
    const interactions = await UserInteraction.find().sort({ createdAt: -1 }).lean();

    res.send({
      status: true,
      data: interactions,
    });
  } catch (error: any) {
    console.error("getAllInteractions error:", error.message);
    res.send({
      status: false,
      errors: [error.message || "Ошибка при получении истории взаимодействий"],
    });
  }
}

