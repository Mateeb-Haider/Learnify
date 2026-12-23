import { Redis } from "ioredis";
require("dotenv").config();

if (!process.env.REDIS_URL) {
  throw new Error("REDIS_URL is not set");
}

// Fail fast when Redis is unreachable instead of queueing commands forever,
// so callers can fall back to MongoDB.
export const redis = new Redis(process.env.REDIS_URL, {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
  connectTimeout: 5000,
  retryStrategy: (times) => Math.min(times * 1000, 30000),
});

let lastErrorLog = 0;
redis.on("ready", () => console.log("Redis connected"));
redis.on("error", (err) => {
  // Log at most once a minute while Redis is down.
  if (Date.now() - lastErrorLog > 60000) {
    lastErrorLog = Date.now();
    console.warn(`Redis unavailable, using database only: ${err.message}`);
  }
});

// Cache helpers: a Redis failure is treated as a cache miss, never an error.
export const cacheGet = async (key: string): Promise<string | null> => {
  try {
    return await redis.get(key);
  } catch {
    return null;
  }
};

export const cacheSet = async (
  key: string,
  value: string,
  ttlSeconds?: number,
): Promise<void> => {
  try {
    if (ttlSeconds) await redis.set(key, value, "EX", ttlSeconds);
    else await redis.set(key, value);
  } catch {
    // ignore: cache is optional
  }
};

export const cacheDel = async (...keys: string[]): Promise<void> => {
  try {
    await redis.del(...keys);
  } catch {
    // ignore: cache is optional
  }
};
