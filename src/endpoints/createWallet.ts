import axios from "axios";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { WALLET_URL } from "../all-env";
import { User } from "../models/user";

export async function createWallet(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    const { currency, network, email } = req.body;

    console.log("createWallet request:", { currency, network, email });
    const user = await User.findOne({ email });
    if (!user) {
      res.send({
        status: false,
        errors: ["User not found"],
      });
      return;
    }
    const userMongoId = user._id.toString();
    console.log("userMongoId: ", userMongoId);

    const request = {
      currency,
      userMongoId,
      network,
    };
    console.log("request: ", request);
    const response = await axios.post(WALLET_URL + "/cryptocloud/static-wallet", request);

    console.log("WALLET_URL response:", response.data);
    const result = {
      status: response.data.status === "success" || response.data.status,
      data: response.data.result || response.data.data,
    };
    console.log("result: ", result);
    res.send(result);
  } catch (error: any) {
    console.error("createWallet error:", error.response?.data || error.message);
    res.send({
      status: false,
      errors: [error.response?.data?.message || "Failed to create wallet"],
    });
  }
}
