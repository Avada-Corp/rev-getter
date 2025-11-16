import axios from "axios";
import { API_URL, PROMOCODES_URL } from "../../all-env";
import { getQueryString } from "../../shared/helpers";
import { RequestPost, ResponseGetter } from "../../shared/interfaces";
import { guardRequestAsync } from "../../shared/guard";

export async function getPromocodes(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("cancelAllOrders is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  try {
    const url = PROMOCODES_URL + `/admin/promocodes`;
    console.log("Forwarding request to: ", url);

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

export async function generatePromocodes(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  // console.info("cancelAllOrders is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  try {
    const url = PROMOCODES_URL + `/admin/promocodes/generate`;
    console.log("Forwarding request to: ", url);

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

export async function deactivatePromocode(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  try {
    const promocodeId = req.params.promocodeId;
    const url = PROMOCODES_URL + `/admin/promocodes/${promocodeId}/deactivate`;
    console.log("Forwarding request to: ", url);

    const response = await axios({
      method: "PATCH",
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

export async function deletePromocode(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  try {
    const promocodeId = req.params.promocodeId;
    const url = PROMOCODES_URL + `/admin/promocodes/${promocodeId}`;
    console.log("Forwarding request to: ", url);

    const response = await axios({
      method: "DELETE",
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

export async function activatePromocode(req: RequestPost, res: ResponseGetter) {
  const isValid = await guardRequestAsync(req);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  try {
    const promocodeId = req.params.promocodeId;
    const url = PROMOCODES_URL + `/admin/promocodes/${promocodeId}/activate`;
    console.log("Forwarding request to: ", url);

    const response = await axios({
      method: "PATCH",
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
