import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestSuperUserAsync } from "../../shared/guard";
import { User } from "../../models/user";
import { Setting } from "../../models/settings";

interface UpdateFreezePeriodRequest {
  email: string;
  freezePeriod: number | null;
}

interface RemoveFreezePeriodRequest {
  email: string;
}

interface UpdateDefaultFreezePeriodRequest {
  freezePeriod: number | null;
}

interface SetUserFreezeCreditStatusRequest {
  email: string;
  canWorkOnCredit: boolean;
}

function validateFreezePeriod(freezePeriod: any): string[] {
  const errors: string[] = [];

  if (freezePeriod !== null && freezePeriod !== undefined) {
    if (typeof freezePeriod !== "number") {
      errors.push("freezePeriod должен быть числом или null");
    } else if (freezePeriod < 1 || freezePeriod > 365) {
      errors.push("freezePeriod должен быть от 1 до 365 дней");
    }
  }

  return errors;
}

function validateUpdateFreezePeriodRequest(data: any): string[] {
  const errors: string[] = [];

  if (!data.email || typeof data.email !== "string") {
    errors.push("email обязательное поле");
  }

  // Проверяем email формат
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (data.email && !emailRegex.test(data.email)) {
    errors.push("Неверный формат email");
  }

  if (data.freezePeriod === undefined) {
    errors.push("freezePeriod обязательное поле");
  }

  const freezeErrors = validateFreezePeriod(data.freezePeriod);
  errors.push(...freezeErrors);

  return errors;
}

function validateRemoveFreezePeriodRequest(data: any): string[] {
  const errors: string[] = [];

  if (!data.email || typeof data.email !== "string") {
    errors.push("email обязательное поле");
  }

  // Проверяем email формат
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (data.email && !emailRegex.test(data.email)) {
    errors.push("Неверный формат email");
  }

  return errors;
}

function validateUpdateDefaultFreezePeriodRequest(data: any): string[] {
  const errors: string[] = [];

  if (data.freezePeriod === undefined) {
    errors.push("freezePeriod обязательное поле");
  }

  const freezeErrors = validateFreezePeriod(data.freezePeriod);
  errors.push(...freezeErrors);

  return errors;
}

function validateSetUserFreezeCreditStatusRequest(data: any): string[] {
  const errors: string[] = [];

  if (!data.email || typeof data.email !== "string") {
    errors.push("email обязательное поле");
  }

  // Проверяем email формат
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (data.email && !emailRegex.test(data.email)) {
    errors.push("Неверный формат email");
  }

  if (typeof data.canWorkOnCredit !== "boolean") {
    errors.push("canWorkOnCredit должен быть boolean");
  }

  return errors;
}

// Обновление срока заморозки пользователя
export async function updateUserFreezePeriod(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const validationErrors = validateUpdateFreezePeriodRequest(req.body);
  if (validationErrors.length > 0) {
    res.send({
      status: false,
      errors: validationErrors,
    });
    return;
  }

  try {
    const { email, freezePeriod } = req.body;

    const user = await User.findOneAndUpdate({ email }, { freezePeriod }, { new: true });

    if (!user) {
      res.send({
        status: false,
        messages: ["Пользователь не найден"],
        errors: [`User with email '${email}' not found`],
      });
      return;
    }

    res.send({
      status: true,
      messages: ["Срок заморозки обновлен"],
      data: {
        email: user.email,
        freezePeriod: user.freezePeriod,
      },
    });
  } catch (error: any) {
    console.error("Error updating freeze period:", error);
    res.send({
      status: false,
      messages: ["Внутренняя ошибка сервера"],
    });
  }
}

// Снятие заморозки пользователя
export async function removeUserFreezePeriod(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const validationErrors = validateRemoveFreezePeriodRequest(req.body);
  if (validationErrors.length > 0) {
    res.send({
      status: false,
      errors: validationErrors,
    });
    return;
  }

  try {
    const { email } = req.body;

    const user = await User.findOneAndUpdate({ email }, { freezePeriod: null }, { new: true });

    if (!user) {
      res.send({
        status: false,
        messages: ["Пользователь не найден"],
        errors: [`User with email '${email}' not found`],
      });
      return;
    }

    res.send({
      status: true,
      messages: ["Заморозка снята"],
      data: {
        email: user.email,
        freezePeriod: user.freezePeriod,
      },
    });
  } catch (error: any) {
    console.error("Error removing freeze period:", error);
    res.send({
      status: false,
      messages: ["Внутренняя ошибка сервера"],
    });
  }
}

// Получение настройки по умолчанию
export async function getDefaultFreezePeriod(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  try {
    const setting = await Setting.findOne({ key: "defaultFreezePeriod" });
    console.log("setting: ", setting);

    res.send({
      status: true,
      data: setting?.value || null,
    });
  } catch (error: any) {
    console.error("Error getting default freeze period:", error);
    res.send({
      status: false,
      messages: ["Внутренняя ошибка сервера"],
    });
  }
}

// Обновление настройки по умолчанию
export async function updateDefaultFreezePeriod(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const validationErrors = validateUpdateDefaultFreezePeriodRequest(req.body);
  if (validationErrors.length > 0) {
    res.send({
      status: false,
      errors: validationErrors,
    });
    return;
  }

  try {
    const { freezePeriod } = req.body;

    const setting = await Setting.findOneAndUpdate(
      { key: "defaultFreezePeriod" },
      {
        key: "defaultFreezePeriod",
        value: freezePeriod,
        type: "number",
        description: "Настройка срока заморозки по умолчанию (дни)",
      },
      { new: true, upsert: true },
    );

    res.send({
      status: true,
      messages: ["Настройка по умолчанию обновлена"],
      data: setting.value,
    });
  } catch (error: any) {
    console.error("Error updating default freeze period:", error);
    res.send({
      status: false,
      messages: ["Внутренняя ошибка сервера"],
    });
  }
}

export async function setUserFreezeCreditStatus(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const validationErrors = validateSetUserFreezeCreditStatusRequest(req.body);
  if (validationErrors.length > 0) {
    res.send({
      status: false,
      errors: validationErrors,
    });
    return;
  }

  try {
    const { email, canWorkOnCredit } = req.body;

    const user = await User.findOneAndUpdate({ email }, { canWorkOnCredit }, { new: true });

    if (!user) {
      res.send({
        status: false,
        messages: ["Пользователь не найден"],
        errors: [`User with email '${email}' not found`],
      });
      return;
    }

    res.send({
      status: true,
      messages: ["Статус кредитования обновлен"],
      data: {
        email: user.email,
        canWorkOnCredit: user.canWorkOnCredit,
      },
    });
  } catch (error: any) {
    console.error("Error updating freeze credit status:", error);
    res.send({
      status: false,
      messages: ["Внутренняя ошибка сервера"],
    });
  }
}
