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

export async function updateScenes(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  try {
    const scenes: SceneData[] = req.body.scenes;

    if (!Array.isArray(scenes)) {
      res.send({
        status: false,
        errors: ["Поле scenes должно быть массивом"],
      });
      return;
    }

    // Валидация данных
    for (const scene of scenes) {
      if (!scene.sceneId || !scene.welcomeText) {
        res.send({
          status: false,
          errors: ["Каждая сцена должна содержать sceneId и welcomeText"],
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
    }

    // Удаляем все существующие сцены
    await Scene.deleteMany({});

    // Создаем новые сцены
    const createdScenes = await Scene.insertMany(scenes);

    res.send({
      status: true,
      data: createdScenes,
    });
  } catch (error: any) {
    console.error("Error in updateScenes:", error);
    res.send({
      status: false,
      errors: ["Ошибка при обновлении списка сцен"],
    });
  }
}
