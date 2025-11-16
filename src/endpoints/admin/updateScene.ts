import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { Scene } from "../../models/scene";

interface ReminderButton {
  text: string;
  action: string;
  url?: string;
}

interface Reminder {
  timer: number;
  text: string;
  buttons: ReminderButton[];
}

interface WelcomeButton {
  text: string;
  targetSceneId: string;
  action?: string;
}

interface SceneData {
  sceneId: string;
  welcomeText: string;
  welcomeButtons: WelcomeButton[];
  reminders: Reminder[];
}

export async function updateScene(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  try {
    const scene = req.body as unknown as SceneData;

    if (!scene.sceneId || !scene.welcomeText) {
      res.send({
        status: false,
        errors: ["Сцена должна содержать sceneId и welcomeText"],
      });
      return;
    }

    // Валидация welcomeButtons
    if (scene.welcomeButtons) {
      for (const button of scene.welcomeButtons) {
        if (!button.text || !button.targetSceneId) {
          res.send({
            status: false,
            errors: ["Каждая кнопка приветствия должна содержать text и targetSceneId"],
          });
          return;
        }
      }
    }

    // Валидация reminders
    if (scene.reminders) {
      for (const reminder of scene.reminders) {
        if (typeof reminder.timer !== "number" || !reminder.text) {
          res.send({
            status: false,
            errors: ["Каждое напоминание должно содержать timer (число) и text"],
          });
          return;
        }

        if (reminder.buttons) {
          for (const button of reminder.buttons) {
            if (!button.text || !button.action) {
              res.send({
                status: false,
                errors: ["Каждая кнопка напоминания должна содержать text и action"],
              });
              return;
            }
          }
        }
      }
    }

    // Обновляем сцену по sceneId
    const updatedScene = await Scene.findOneAndUpdate(
      { sceneId: scene.sceneId },
      {
        welcomeText: scene.welcomeText,
        welcomeButtons: scene.welcomeButtons || [],
        reminders: scene.reminders || [],
      },
      { new: true, upsert: true }
    );

    if (!updatedScene) {
      res.send({
        status: false,
        errors: ["Ошибка при обновлении сцены"],
      });
      return;
    }

    res.send({
      status: true,
      data: updatedScene,
    });
  } catch (error: any) {
    console.error("Error in updateScene:", error);
    res.send({
      status: false,
      errors: ["Ошибка при обновлении сцены"],
    });
  }
}

