import { API_URL, REPORTS_URL } from "../all-env";
import { getUserNames, getUserNamesAsync } from "../shared/getUserNameByEmail";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import axios from "axios";
import zlib from "zlib";

export async function getPnlReportsUsers(req: RequestPost, res: ResponseGetter) {
  const { from, to, email } = req.body;
  if (from == null || to == null) {
    res.send({ status: false, errors: ["No period received"] });
    return;
  }
  if (email == null) {
    const token = req.headers.authorization?.split(" ")[1] || "";
    const user = await axios.post(API_URL + "/auth/user/", { token }).then((d) => d.data);
    const { hasAdminAccess } = await import("../shared/roleHelpers");
    if (!hasAdminAccess(user)) {
      res.status(401).send({ status: false, errors: ["No permission"] });
      return;
    }
  }
  const url = REPORTS_URL + `/getPnlUsernames`;
  const result = await axios.get(url).then((d) => d.data);
  const clearData = result.data
    .map((val) => ({
      username: val.username,
    }))
    .sort((a, b) => a.username.localeCompare(b.username));
  const resultValue = {
    status: result.status,
    data: clearData,
  };
  console.log("result getPnlReportsUsers length: ", Buffer.byteLength(JSON.stringify(resultValue)));

  res.send(resultValue);
}

export async function getClearPnlReportsWithoutDoubts(req: RequestPost, res: ResponseGetter) {
  const { from, to, email } = req.body;
  if (from == null || to == null) {
    res.send({ status: false, errors: ["No period received"] });
    return;
  }
  if (email == null) {
    const token = req.headers.authorization?.split(" ")[1] || "";
    const user = await axios.post(API_URL + "/auth/user/", { token }).then((d) => d.data);
    const { hasAdminAccess } = await import("../shared/roleHelpers");
    if (!hasAdminAccess(user)) {
      res.status(401).send({ status: false, errors: ["No permission"] });
      return;
    }
  }

  try {
    const url = REPORTS_URL + `/getAllReports/${from}/${to}`;
    const result = await axios.get(url).then((d) => d.data);

    const clearData = result.data.map((val) => ({
      username: val.username,
      apiName: val.apiName,
      start: val.start,
      to: val.to,
      transfers: val.transfers,
      totalBalance: val.totalBalance,
      pnl: val.pnl,
      tgAccount: val.tgAccount,
      // api: [],
      api: val.api,
      pnlDaily: val.pnlDaily,
      keyId: val.keyId,
    }));

    const resultValue = {
      status: result.status,
      data: clearData,
    };

    const jsonString = JSON.stringify(resultValue);
    const dataSize = Buffer.byteLength(jsonString);
    console.log("result getClearPnlReportsWithoutDoubts length: ", dataSize);

    // // Check if data is too large (>15MB)
    // if (dataSize > 15 * 1024 * 1024) {
    //   console.log("Data too large, implementing pagination");
    //   res.status(413).send({
    //     status: false,
    //     errors: ["Data too large. Please use pagination or smaller date range."],
    //   });
    //   return;
    // }

    // Compress data using gzip
    const compressed = zlib.gzipSync(jsonString);
    const compressedSize = compressed.length;
    console.log(
      "Compressed size: ",
      compressedSize,
      "Original size: ",
      dataSize,
      "Compression ratio: ",
      ((1 - compressedSize / dataSize) * 100).toFixed(2) + "%",
    );

    // Set compression headers
    res.set({
      "Content-Encoding": "gzip",
      "Content-Type": "application/json",
      "Content-Length": compressedSize.toString(),
    });

    res.end(compressed);
  } catch (error) {
    console.error("Error in getClearPnlReportsWithoutDoubts:", error);
    res.status(500).send({
      status: false,
      errors: ["Internal server error"],
    });
  }
}

export async function getSoloNoDoubtsValue(from: number, to: number, email: string) {
  const url = REPORTS_URL + `/getUsernameReports/${from}/${to}/${email}`;
  const result = await axios.get(url).then((d) => d.data);

  console.log("getSoloNoDoubtsValue result.data: ", result.data.length);
  console.log("getSoloNoDoubtsValue result.data: ", result.data[0]);
  const clearData = result.data.map((val) => ({
    username: val.username,
    apiName: val.apiName,
    start: val.start,
    to: val.to,
    transfers: val.transfers,
    totalBalance: val.totalBalance,
    pnl: val.pnl,
    tgAccount: val.tgAccount,
    // api: [],
    api: val.api,
    pnlDaily: val.pnlDaily,
    keyId: val.keyId,
  }));

  console.log("clearData: ", clearData);
  const resultValue = {
    status: result.status,
    data: clearData,
  };
  return resultValue;
}

export async function getSoloPnlReportsWithoutDoubts(req: RequestPost, res: ResponseGetter) {
  const { from, to, email } = req.body;
  if (from == null || to == null || email == null) {
    res.send({ status: false, errors: ["No period or email received "] });
    return;
  }

  const resultValue = await getSoloNoDoubtsValue(from, to, email);
  console.log("result getSoloDoubts length: ", Buffer.byteLength(JSON.stringify(resultValue)));

  res.send(resultValue.data);
}

export async function getSoloPnlReportsWithoutDoubtsByUsername(req: RequestPost, res: ResponseGetter) {
  const { from, to, username } = req.body;
  console.log("getSoloPnlReportsWithoutDoubtsByUsername: ", from, to, username);
  if (from == null || to == null || username == null) {
    res.send({ status: false, errors: ["No period or email received"] });
    return;
  }

  const userNames = await getUserNamesAsync();
  console.log("userNames: ", userNames);
  const email = userNames.find((val) => val.username === username)?.email;
  if (email == null) {
    res.send({ status: false, errors: ["No email found"] });
    return;
  }
  const resultValue = await getSoloNoDoubtsValue(from, to, email);
  console.log("resultValue: ", resultValue);
  console.log("result getSoloDoubts length: ", Buffer.byteLength(JSON.stringify(resultValue)));

  res.send(resultValue);
}
