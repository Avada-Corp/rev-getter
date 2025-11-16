import { Request, Response, NextFunction } from "express";

// Основной middleware
export function activityLogger(req: Request, res: Response, next: NextFunction) {
  const start = process.hrtime();
  const timestamp = new Date().toISOString();

  console.log(`[${timestamp}] → ${req.method} ${req.originalUrl}`);

  res.on("finish", () => {
    const [sec, nano] = process.hrtime(start);
    const durationMs = (sec * 1000 + nano / 1e6).toFixed(2);
    console.log(`[${timestamp}] ← ${req.method} ${req.originalUrl} [${res.statusCode}] - ${durationMs}ms`);
  });

  next();
}
