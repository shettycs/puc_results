import crypto from "crypto";
import { redis } from "./redis";

const TTL = 120;
const MAX_TRIES = 5;

const key = (mobile: string) => `otp:${mobile}`;
const triesKey = (mobile: string) => `otp:tries:${mobile}`;

function hash(otp: string) {
  return crypto.createHmac("sha256", process.env.OTP_PEPPER!).update(otp).digest("hex");
}

export function generateOtp() {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, "0");
}

export async function storeOtp(mobile: string, otp: string) {
  await redis.set(key(mobile), hash(otp), { ex: TTL });
  await redis.set(triesKey(mobile), 0, { ex: TTL });
}

export async function verifyOtp(mobile: string, otp: string) {
  const tries = (await redis.incr(triesKey(mobile))) ?? 1;
  if (tries > MAX_TRIES) return { ok: false, reason: "too_many" as const };

  const stored = await redis.get<string>(key(mobile));
  if (!stored) return { ok: false, reason: "expired" as const };
  if (stored !== hash(otp)) return { ok: false, reason: "mismatch" as const };

  await redis.del(key(mobile), triesKey(mobile));
  return { ok: true as const };
}
