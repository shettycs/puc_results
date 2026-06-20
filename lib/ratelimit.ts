import { Ratelimit } from "@upstash/ratelimit";
import { redis } from "./redis";

export const sendLimiter = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(3, "10 m"),
  prefix: "rl:send",
});
