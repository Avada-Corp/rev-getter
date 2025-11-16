import { Express } from "express";
import axios from "axios";

export function logRequests(app: Express) {
  // Добавляем перехватчик для исходящих запросов через axios
  axios.interceptors.request.use((config) => {
    console.log(`>>>>OUT>>> HTTP: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  });

  // Существующее логирование входящих запросов
  app.use((req, res, next) => {
    console.log(`INCOME HTTP: ${req.url} | Method: ${req.method}`);
    next();
  });
}
