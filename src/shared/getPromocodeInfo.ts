import axios from "axios";
import { RequestPost, ResponseGetter } from "./interfaces";
import { API_URL, PROMOCODES_URL } from "../all-env";

export async function getPromocodeInfo(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    const url = PROMOCODES_URL + `/promocodes/${req.params.promocode}`;
    console.log("Forwarding request to : ", url);

    const response = await axios({
      method: req.method,
      url: url,
      headers: req.headers,
      data: req.body,
      params: req.query,
    });

    res.status(response.status).send(response.data);
  } catch (error: any) {
    console.error("Error forwarding request:", error);
    if (error.response) {
      res.status(error.response.status).send(error.response.data);
    } else {
      res.status(500).send({ status: false, errors: ["Internal server error"] });
    }
  }
}
