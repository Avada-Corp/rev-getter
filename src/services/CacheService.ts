interface CacheEntry {
  data: any;
  timestamp: number;
}

export class CacheService {
  private cache: Map<string, CacheEntry>;
  private readonly cacheTTL: number;

  constructor(ttlMinutes: number = 1) {
    this.cache = new Map();
    this.cacheTTL = ttlMinutes * 60 * 1000; // конвертируем минуты в миллисекунды
  }

  private isCacheValid(timestamp: number): boolean {
    return Date.now() - timestamp < this.cacheTTL;
  }

  public get(key: string): any | null {
    const entry = this.cache.get(key);
    if (entry && this.isCacheValid(entry.timestamp)) {
      return entry.data;
    }
    return null;
  }

  public set(key: string, data: any): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  public clear(): void {
    this.cache.clear();
  }
}
