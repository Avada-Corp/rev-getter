import { sendMessage } from "../telegram";

export function getErrors(response, pair?: string): string[] {
  const res: Array<string | null> = [];
  const errorsForm: any = response.data?.errors_form || response.data?.errors || response.data?.msg;

  if (errorsForm == null) {
    res.push(response.postMessages?.map((m) => m.msg).join(";") || response.data?.msg);
    // Обрабатываем postMessages и извлекаем монету
    if (response.postMessages && Array.isArray(response.postMessages)) {
      response.postMessages.forEach((message: any) => {
        if (
          message.msg &&
          typeof message.msg === "string" &&
          message.msg.includes("Выделенного боту депозита не хватает")
        ) {
          // Проверяем на наличие текста о недостатке депозита
          // Ищем монету в тексте ошибки
          const coinMatch = message.msg.match(/Ваш ордер .+ \s*([A-Z]+)/);
          console.log("coinMatch: ", coinMatch);
          if (coinMatch && coinMatch[1]) {
            const coin = coinMatch[1];
            console.log("coin: ", coin);
            sendMessage([`Для пары ${pair || coin} требуется перенастройка`]);
          }
        }
      });
    }
  } else {
    console.error("errorsForm: ", JSON.stringify(errorsForm));
    try {
      if (Array.isArray(errorsForm)) {
        res.push(errorsForm?.map((m) => m.msg).join(";") || response.data?.msg);
      } else {
        for (const reqType of Object.keys(errorsForm as any)) {
          for (const errType of Object.keys(errorsForm?.[reqType]?.fields)) {
            res.push(`${reqType}: ${errType} - ${(errorsForm?.[reqType]?.fields?.[errType] as any)?.msg}`);
          }
        }
      }
    } catch (error) {}
  }
  return res.filter((v): v is string => v != null);
}
