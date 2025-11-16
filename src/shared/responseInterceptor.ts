import { ResponseInterface } from "./interfaces";

export function resInterceptor(req, res, next) {
  var oldSend = res.send;

  res.send = function (data: ResponseInterface) {
    const newData: ResponseInterface = { ...data };
    if (newData.errors == null) {
      newData.errors = [];
    }
    if (newData.data == null) {
      newData.data = null;
    }
    if (newData.messages == null) {
      newData.messages = [];
    }
    oldSend.apply(res, arguments);
  };
  next();
}
