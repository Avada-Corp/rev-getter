import axios, { AxiosResponse } from "axios";
import { PAYMENT_URL } from "../../all-env";
import { guardRequestAsync } from "../../shared/guard";
import { RequestPost, ResponseInterface } from "../../shared/interfaces";
import { ResponseGetter } from "../../shared/interfaces";

interface TopUpBalanceRequest {
  email: string;
  amount: number;
  explanation?: string;
}

export async function topUpBalance(req: RequestPost, res: ResponseGetter) {
  console.log("topUpBalance: начало выполнения", { body: req.body, timestamp: new Date().toISOString() });

  try {
    if (!(await guardRequestAsync(req))) {
      console.log("topUpBalance: доступ запрещен - неавторизованный запрос");
      return res.status(403).json({ status: false, errors: ["Unauthorized request"] });
    }

    console.log("topUpBalance: авторизация прошла успешно");

    const { email, amount, explanation = "Admin top-up" } = req.body as TopUpBalanceRequest;

    if (!email || typeof amount !== "number") {
      console.log("topUpBalance: валидация не прошла", { email, amount, explanation });
      return res.status(400).json({ status: false, errors: ["Invalid request parameters"] });
    }

    console.log("topUpBalance: валидация прошла успешно", { email, amount, explanation });
    console.log("topUpBalance: отправка запроса к платежному сервису", { url: `${PAYMENT_URL}/payment/add-balance` });

    const response: ResponseInterface = await axios
      .post(`${PAYMENT_URL}/payment/add-balance`, {
        email,
        amount,
        explanation,
      })
      .then((d) => d.data);

    console.log("topUpBalance: получен ответ от платежного сервиса", { response });

    const result = {
      status: response.status,
      messages: response.status ? ["Balance added successfully"] : ["Balance addition failed"],
    };

    console.log("topUpBalance: завершение выполнения", {
      success: response.status,
      result,
      timestamp: new Date().toISOString(),
    });

    return res.status(response.status ? 200 : 400).json(result);
  } catch (error) {
    console.error("topUpBalance: ошибка при выполнении", {
      error: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      timestamp: new Date().toISOString(),
    });

    if (axios.isAxiosError(error)) {
      console.error("topUpBalance: ошибка axios", {
        status: error.response?.status,
        data: error.response?.data,
        url: error.config?.url,
      });

      return res.status(502).json({
        status: false,
        errors: ["Payment server error", error.response?.data || error.message],
      });
    }

    console.error("topUpBalance: внутренняя ошибка сервера");
    return res.status(500).json({
      status: false,
      errors: ["Internal server error"],
    });
  }
}
