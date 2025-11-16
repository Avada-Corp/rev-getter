// import axios from "axios";
// import { RequestPost, ResponseGetter } from "./interfaces";
// import { API_URL, WALLET_URL } from "../all-env";

// export interface CurrencyInfo {
//   id: number;
//   code: string;
//   short_code: string;
//   name: string;
//   is_email_required: boolean;
//   stablecoin: boolean;
//   icon_base: string;
//   icon_network: string;
//   icon_qr: string;
//   order: number;
//   obj_network: {
//     code: string;
//     id: number;
//     icon: string;
//     fullname: string;
//   };
//   enable: boolean;
// }

// interface CreateStaticWalletResult {
//   currency: CurrencyInfo;
//   address: string;
//   uuid: string;
// }

// interface ExtendedCreateStaticWallet extends CreateStaticWalletResult {
//   isNew: boolean;
// }

// export interface CreateStaticWalletResponse {
//   status: string;
//   result: CreateStaticWalletResult;
// }

// export interface ExtendedStaticWallet extends CreateStaticWalletResponse {
//   result: ExtendedCreateStaticWallet;
// }

// export async function getUserIdByEmail(email: string): Promise<string | null> {
//   const user = await axios.get(API_URL + `/auth/user/${email}`).then((d) => d.data);
//   console.log("user: ", user);
//   return user._id || null;
// }

// export async function getWalletForUser(req: RequestPost, res: ResponseGetter): Promise<void> {
//   const { email, currency, network } = req.query;
//   console.log("currency: ", currency);
//   console.log("email: ", email);
//   const userId = await getUserIdByEmail((email as string) || "");
//   if (!userId) {
//     res.send({ status: false, errors: ["User not found"] });
//     return;
//   }
//   const wallet = await axios
//     .post<ExtendedStaticWallet>(WALLET_URL + "/cryptocloud/static-wallet", {
//       identify: userId,
//       currency,
//       userMongoId: userId,
//     })
//     .then((d) => d.data);

//   console.log("wallet: ", wallet);
//   console.log("wallet: ", wallet.result.currency.obj_network);

//   res.send({
//     status: true,
//     data: { address: wallet.result.address, network: wallet.result.currency.obj_network, isNew: wallet.result.isNew },
//   });
// }
