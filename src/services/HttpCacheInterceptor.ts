import axios from "axios";
import { CacheService } from "./CacheService";

export class HttpCacheInterceptor {
  private cacheService: CacheService;
  // TODO 
  private readonly cachableUrls = [
    "/auth/user/",
    // "/auth/getUsernames",
    "/auth/getAllReferrers/"
  ];

  constructor() {
    this.cacheService = new CacheService(1); // 1 минута
    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Перехватчик запросов
    axios.interceptors.request.use((config) => {
      const url = config.url || "";

      if (this.cachableUrls.some((cacheUrl) => url.includes(cacheUrl))) {
        const cachedData = this.cacheService.get(url);
        console.log("!!!!!!!!!!!!!!!!!!!!cachedData: ", cachedData != null);

        if (cachedData) {
          console.log(`Cache hit for ${url}`);
          return Promise.reject({
            response: { data: cachedData },
            __CACHED: true,
          });
        }
      }

      return config;
    });

    // Перехватчик ответов
    axios.interceptors.response.use(
      (response) => {
        const url = response.config.url || "";
        if (this.cachableUrls.some((cacheUrl) => url.includes(cacheUrl))) {
          this.cacheService.set(url, response.data);
        }
        return response;
      },
      (error) => {
        if (error.__CACHED) {
          return error.response;
        }
        return Promise.reject(error);
      },
    );
  }
}
