import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";
import { Scene } from "../../models/scene";

export async function getScenes(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  try {
    const scenes = await Scene.find().sort({ createdAt: -1 });
    res.send({
      status: true,
      data: scenes,
    });
  } catch (error: any) {
    console.error("Error in getScenes:", error);
    res.send({
      status: false,
      errors: ["Ошибка при получении списка сцен"],
    });
  }
}
