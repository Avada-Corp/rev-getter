import axios from "axios";
import { RequestPost, ResponseGetter } from "../shared/interfaces";
import { WALLET_URL } from "../all-env";
import { User } from "../models/user";

export async function getUserWallets(req: RequestPost, res: ResponseGetter): Promise<void> {
  try {
    const { email, language } = req.body;
    console.log("email : ", email);

    const user = await User.findOneAndUpdate(
      { email },
      { $setOnInsert: { email } }, // или другие поля по умолчанию
      { upsert: true, new: true },
    );

    // if (!user) {
    //   res.send({
    //     status: false,
    //     errors: ["User not found"],
    //   });
    //   return;
    // }
    const userMongoId = user._id.toString();
    console.log("userMongoId: ", userMongoId);

    console.log("getUserWallets request:", { email, language });

    console.log("WALLET_URL: ", WALLET_URL);
    const response = await axios.get(WALLET_URL + `/cryptocloud/wallets/user/${userMongoId}`).then((d) => d.data);

    console.log("WALLET_URL response:", response.data);

    res.send({
      status: response.status,
      data: response.data,
    });
  } catch (error: any) {
    console.error("getUserWallets error:", error.response?.data || error.message);
    res.send({
      status: false,
      errors: [error.response?.data?.message || "Failed to get user wallets"],
    });
  }
}
