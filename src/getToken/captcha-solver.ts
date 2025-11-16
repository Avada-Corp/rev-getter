const key = "53a79feba1432af581603b3f734a6982";
import axios from "axios";

async function timeoutAsync(msCount: number) {
  return new Promise((resolve) => {
    setTimeout(resolve, msCount);
  });
}

export async function solveAsync() {
  const initialUrl = "https://rucaptcha.com/in.php";
  const method = "userrecaptcha";
  const googlekey = "6LeQDWYaAAAAAPUoBoIEo2blRv4APQ5BDTYmf3MC";
  const pageurl = "https://revenuebot.io/login.html";
  const { request: id } = await axios
    .get(initialUrl, {
      params: {
        key,
        method,
        googlekey,
        pageurl,
        header_acao: 1,
        json: 1,
        numeric: 1,
      },
    })
    .then((v) => v.data);

  let status: any = 0;
  const getResUrl = "https://rucaptcha.com/res.php";
  const getResOptions = {
    key,
    id,
    action: "get",
    header_acao: 1,
    json: 1,
  };
  let captcha = { status: 0, request: "" };
  do {
    await timeoutAsync(15000);
    captcha = await axios
      .get(getResUrl, { params: getResOptions })
      .then((response) => response.data)
      .catch((err) => console.error(err));
    console.info("captcha: ", captcha);
    status = captcha.status;
  } while (status === 0);
  console.info("captcha.request: ", captcha.request);
  return captcha.request;
}
