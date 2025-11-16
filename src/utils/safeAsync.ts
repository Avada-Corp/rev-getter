// Утилита для безопасного выполнения async функций
export const safeAsync = <T>(fn: () => Promise<T>) => {
  return fn().catch((error) => {
    console.error("[SAFE ASYNC] Ошибка перехвачена:", error);
    return null;
  });
};

// Обёртка для Express route handlers
export const safeHandler = (fn: Function) => (req: any, res: any, next: any) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

// Обёртка для axios запросов
export const safeAxios = async (axiosCall: () => Promise<any>) => {
  try {
    return await axiosCall();
  } catch (error: any) {
    console.error("[SAFE AXIOS] Ошибка сети:", {
      message: error.message,
      code: error.code,
      url: error.config?.url,
    });
    return { error: true, message: error.message };
  }
};
