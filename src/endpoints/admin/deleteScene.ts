import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { Scene } from "../../models/scene";

export async function deleteScene(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  try {
    const { sceneId } = req.body as { sceneId?: string };

    if (!sceneId) {
      res.send({
        status: false,
        errors: ["sceneId обязателен"],
      });
      return;
    }

    const deletedScene = await Scene.findOneAndDelete({ sceneId });

    if (!deletedScene) {
      res.send({
        status: false,
        errors: ["Сцена с таким sceneId не найдена"],
      });
      return;
    }

    res.send({
      status: true,
      data: deletedScene,
      messages: ["Сцена успешно удалена"],
    });
  } catch (error: any) {
    console.error("Error in deleteScene:", error);
    res.send({
      status: false,
      errors: ["Ошибка при удалении сцены"],
    });
  }
}
