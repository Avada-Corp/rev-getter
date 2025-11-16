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

export async function createScene(req: RequestPost, res: ResponseGetter) {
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

    // Проверяем, существует ли уже сцена с таким sceneId
    const existingScene = await Scene.findOne({ sceneId: scene.sceneId });
    if (existingScene) {
      res.send({
        status: false,
        errors: ["Сцена с таким sceneId уже существует"],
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

    // Создаем новую сцену
    const newScene = await Scene.create({
      sceneId: scene.sceneId,
      welcomeText: scene.welcomeText,
      welcomeButtons: scene.welcomeButtons || [],
      reminders: scene.reminders || [],
    });

    res.send({
      status: true,
      data: newScene,
    });
  } catch (error: any) {
    console.error("Error in createScene:", error);
    if (error.code === 11000) {
      res.send({
        status: false,
        errors: ["Сцена с таким sceneId уже существует"],
      });
      return;
    }
    res.send({
      status: false,
      errors: ["Ошибка при создании сцены"],
    });
  }
}

