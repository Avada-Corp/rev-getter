import { markets } from "../shared/revConstants";
import { queue } from "../endpoints/helpers/queue";
import { BUILD_TIMESTAMP, MAIN_PREFIX } from "../all-env";

const botConfig = {
  extra: {},
  action: "apikeys.addNew",
  lang: "ru",
  version: "1.0.0",
  build_timestamp: BUILD_TIMESTAMP,
};

const pager = {
  total: 2,
  page: 1,
  perPage: 10,
  filters: { states: [-1], statuses: [-1], exchanges: [-1] },
  sort_column: "",
  query: "",
  sort_dir: "asc",
};

export async function createApiAsync({
  name,
  exchange,
  key,
  secret,
  email,
}: {
  name: string;
  exchange: string;
  key: string;
  secret: string;
  email: string;
}): Promise<{
  status: boolean;
  postMessages: any;
  apiId: string | null;
  errors: string[];
}> {
  if (name == null || exchange == null || key == null || secret == null) {
    return {
      status: false,
      postMessages: null,
      apiId: null,
      errors: [],
    };
  }
  const apiName = `${MAIN_PREFIX}_${email}_${markets[exchange]}_${name}`;
  console.log("apiName: ", apiName);
  const apiRecord = {
    name: apiName,
    exchange,
    key,
    sign: secret,
    _formPath: "apikeys.addNew",
  };

  const botSettings = {
    data: {
      records: [apiRecord],
      pager,
    },
    ...botConfig,
  };

  const res = await queue.addQueueAsync({
    settings: botSettings,
    textRes: `При создании апи ключей ${markets[exchange]}`,
    userEmail: email,
    isImportantMessage: true,
    isShowServerMessage: true,
  });
  console.log("!createApiAsync res: ", res.data);
  const status = res.data?.status;

  const createdKey = res.data?.records.find((k) => k.name === apiName)?.id || null;
  const isWrongApiKey =
    res.data?.errors_form?.["apikeys.addNew"]?.fields?.key?.code === 304 ||
    res.data?.errors_form?.["apikeys.addNew"]?.fields?.sign?.code === 305;
  console.log("fields: ", JSON.stringify(res.data?.errors_form?.["apikeys.addNew"]?.fields || {}));
  const isKeyExists =
    res.data?.errors_form?.["apikeys.addNew"]?.fields?.key?.code === 374 ||
    res.data?.errors_form?.["apikeys.addNew"]?.fields?.sign?.code === 374;
  // TG Bot реагирует на текст ошибки, не менять без крайней необходимости
  const errors = isWrongApiKey
    ? ["API не работает. Проверьте ключи на ошибки и разрешения на фьючерсную торговлю"]
    : isKeyExists
    ? ["Ключ уже существует"]
    : ["Создание апи ключа прошло неудачно"];

  return {
    status,
    postMessages: res.postMessages,
    apiId: createdKey,
    errors,
  };
}
