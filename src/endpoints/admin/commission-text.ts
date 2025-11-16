import axios from "axios";
import { TG_URL } from "../../all-env";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestSuperUserAsync } from "../../shared/guard";

interface CommissionTextResponse {
  ru: string;
  en: string;
}

interface UpdateCommissionTextRequest {
  lang: string;
  text: string;
}

export async function getCommissionText(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  try {
    const url = `${TG_URL}/dictionary/commission-calculation`;
    console.log("Fetching commission text from: ", url);

    const response = await axios.get<CommissionTextResponse>(url, {
      headers: {
        "Content-Type": "application/json",
      },
    });

    res.status(response.status).send({
      status: true,
      data: response.data,
    });
  } catch (error: any) {
    console.error("Error fetching commission text:", error?.response?.data || error.message);

    if (error?.response?.data) {
      res.status(error.response.status).send(error.response.data);
    } else {
      res.status(500).send({
        status: false,
        errors: ["Internal server error"],
      });
    }
  }
}

export async function updateCommissionText(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestSuperUserAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }

  const { lang, text } = req.body as any;

  // Валидация входных данных
  if (!lang || typeof lang !== "string") {
    res.send({
      status: false,
      errors: ["lang обязательное поле и должно быть строкой"],
    });
    return;
  }

  if (!text || typeof text !== "string") {
    res.send({
      status: false,
      errors: ["text обязательное поле и должно быть строкой"],
    });
    return;
  }

  try {
    const url = `${TG_URL}/dictionary/commission-calculation`;
    console.log("Updating commission text at: ", url);

    const response = await axios.post(
      url,
      { lang, text },
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    res.status(response.status).send({
      status: response.data.status,
      data: response.data.data,
    });
  } catch (error: any) {
    console.error("Error updating commission text:", error?.response?.data || error.message);

    if (error?.response?.data) {
      res.status(error.response.status).send(error.response.data);
    } else {
      res.status(500).send({
        status: false,
        errors: ["Internal server error"],
      });
    }
  }
}
