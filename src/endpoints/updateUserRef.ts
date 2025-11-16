import { markets } from "../shared/helpers";
import { RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { guardRequestAsync } from "../shared/guard";
import { API_URL } from "../all-env";
import axios from "axios";

export async function updateUserRef(req: RequestPost, res: ResponseGetter) {
  console.log('updateUserRef: ', req.body);
  const isValid = await guardRequestAsync(req);
  console.info("updateUserRef is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Not valid request"] });
    return;
  }
  const { newParentRef, email } = req.body;

  const result = await axios.post(API_URL + "/auth/updateUserRef/", {
    email,
    newParentRef,
  }).then((d) => d.data);
  console.log('result: ', result);
  res.send({
    status: result.status,
    messages: [result.message],
  });
}
