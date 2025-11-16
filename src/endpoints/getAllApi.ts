import { markets } from "../shared/helpers";
import { RequestPost, ResponseGetter, UserApi } from "../shared/interfaces";
import { User } from "./../models/user";
import { guardRequestAsync } from "../shared/guard";
import { cryptoDb } from "../shared/cryptoDb";
import { privateCommissionSchema } from "../models/privateCommissions";

export async function getAllApi(req: RequestPost, res: ResponseGetter) {
  const { email } = req.body;
  if (email == null) {
    res.send({ status: false, errors: ["No email received"] });
    return;
  }
  const apiArray = await User.findOne({ email });
  const apiForShow: UserApi[] =
    apiArray?.api.map((a) => {
      const secret = cryptoDb.getSlicedString(a.secret);
      return {
        key: a.key,
        name: a.name,
        market: a.market,
        secret,
        id: a.rev_id,
        status: null,
        startedBotShortCount: "",
        startedBotLongCount: "",
        botIds: a.botIds,
      };
    }) || [];
  res.send({
    status: true,
    data: apiForShow,
  });
}

interface ApiByApi {
  key: string;
  secret: string;
  name: string;
  market: string;
  email: string;
}
export async function getAllApiByApi(req: RequestPost, res: ResponseGetter): Promise<void> {
  const isValid = await guardRequestAsync(req);
  console.info("getAllApiByApi is valid request: ", isValid);
  if (!isValid) {
    res.send({ status: false, errors: ["Invalid request"] });
    return;
  }

  // Get all users with API arrays
  const apiArray: ApiByApi[] = await User.aggregate([
    {
      $facet: {
        usersWithApis: [
          { $match: { api: { $exists: true, $ne: [] } } },
          { $unwind: "$api" },
          {
            $project: {
              email: "$email",
              key: "$api.key",
              secret: "$api.secret",
              name: "$api.name",
              market: "$api.market",
              rev_id: "$api.rev_id" + "$api._id",
              rev_id_orig: "$api.rev_id",
              id: "$api._id",
              _id: "$api._id",
              commissionType: "$commissionType",
              privateCommission: "$privateCommission",
              updatedAt: "$api.updatedAt",
              expirationDate: "$api.expirationDate",
            },
          },
        ],
        usersWithEmptyApis: [
          { $match: { api: { $exists: true, $size: 0 } } },
          {
            $project: {
              email: "$email",
              key: "",
              secret: "",
              name: "",
              market: "",
              rev_id: "",
              rev_id_orig: "",
              id: null,
              _id: null,
              commissionType: "$commissionType",
              privateCommission: "$privateCommission",
            },
          },
        ],
      },
    },
    { $project: { combined: { $concatArrays: ["$usersWithApis", "$usersWithEmptyApis"] } } },
    { $unwind: "$combined" },
    { $replaceRoot: { newRoot: "$combined" } },
  ]);

  console.log("apiArray: ", apiArray.length);
  res.send({
    status: true,
    data: apiArray.map((a) => ({
      ...a,
      secret: a.secret ? cryptoDb.decodeReports(a.secret) : "",
      market: a.market ? markets.find((m) => m.val === a.market)?.name : "",
    })),
  });
}

export async function updateTransferStatus(req: RequestPost, res: ResponseGetter): Promise<void> {
  const { email, apiKey, transferStatus } = req.body;
  User.updateOne({ email: email, "api._id": apiKey }, { $set: { "api.$.isTransferHistoryAvailable": transferStatus } })
    .then((result) => {
      console.info("updateTransferStatus result:", result);
    })
    .catch((error) => {
      console.error("Error updating API document within user:", error?.message || error);
    });
  res.send({
    status: true,
  });
}
