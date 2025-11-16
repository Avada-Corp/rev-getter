import axios from "axios";
import { User } from "../models/user";
import { getQueryString } from "../shared/helpers";

async function createNewAsync(apiName: string, newUserTg: string): Promise<void> {
  // поменял сигнатуру на аус сервере - там рефайди как необязательный - глянуть на логику, если использовать
  // const url = API_URL + "/auth/getEmailByTg/" + `?${getQueryString({ chatId: newUserTg, userName: null })}`;
  // const email = await axios.get(url).then((d) => d.data);
  // const api = (await User.findOne({ "api.name": apiName }).lean())?.api.find((a) => a.name === apiName);
  // const apiKey = api?.key;
  // await removeFromOldAsync(apiName, apiKey);
  // const isUserExist = (await User.findOne({ email: email.email })) != null;
  // const isApiKeyInUser = (await User.findOne({ email: email.email, "api.key": apiKey })) != null;
  // if (!isApiKeyInUser) {
  //   const api22 = await User.updateOne({ email: email.email }, { $push: { api } }, { upsert: !isUserExist });
  // }
}

async function removeFromOldAsync(apiName: string, apiKey: string | undefined): Promise<void> {
  await User.findOneAndUpdate(
    { "api.name": apiName },
    {
      $pull: {
        api: {
          key: apiKey,
        },
      },
    },
  );
}

export async function move(apiName: string, newUserTg: string) {
  await createNewAsync(apiName, newUserTg);
  //   await removeFromOldAsync(apiName);

  //   const apis = await ApiSoloKey.findOneAndUpdate({ name: apiName }, { user: email });
}

export async function dbWork() {
  // await move("hrunya77", "186696060");
  // await move("Din", "381494367");
  // await move("oneburned", "186362253");
  // await move("Ilya+Evgeny", "130889741");
  // await move("CryptoCotleta", "381494367");
  // await move("Aram", "381494367");
  // await move("Di - #1", "381494367");
  // await move("Dmitrov", "381494367");
  // await move("Olga", "894510509");
  // await move("vaximus2021 - Bybit Futures 3k", "391853749");
  // await move("vaximus2021 - Bybit Futures", "391853749");
  // await move("vaximus2021 - Binance", "391853749");
  // await move("vaximus2021 10k", "391853749");
  // await move("Taras", "521781101");
  // await move("Optimal", "2044268809");
  // await move("Probov Binance Futures", "1242336209");
  // await move("andreyinyan", "812842186");
  // await move("andreyinyan-Ruslan", "1547188708");
  // await move("FunFrog", "51839587");
  // await move("MA000024", "391853749");
  // await move("MA000025", "391853749");
  // await move("Ilya - DmitryFet", "130889741");
  // await move("AndreyVol", "130889741");
  // await move("Ilya - MSch", "130889741");
  // await move("Ilya - Alexey", "130889741");
  // await move("Ilya - Alexey 500", "130889741");
  // await move("Ilya - Dmitry M", "130889741");
  // await move("Ilya - IvanKop", "130889741");
  // await move("Ilya - Ivan Jap", "130889741");
  // await move("Ilya - PavelVol", "130889741");
}
