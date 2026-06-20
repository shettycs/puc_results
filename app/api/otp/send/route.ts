import { NextRequest, NextResponse } from "next/server";
import { generateOtp, storeOtp } from "@/lib/otp";
import { sendOtpSms } from "@/lib/sms";
import { sendLimiter } from "@/lib/ratelimit";

export async function POST(req: NextRequest) {
  const { regNo, mobile } = await req.json();

  if (!/^[A-Za-z0-9]{6,16}$/.test(regNo ?? ""))
    return NextResponse.json({ error: "Invalid registration number" }, { status: 400 });
  if (!/^[6-9]\d{9}$/.test(mobile ?? ""))
    return NextResponse.json({ error: "Enter a valid 10-digit mobile number" }, { status: 400 });

  const { success } = await sendLimiter.limit(mobile);
  if (!success)
    return NextResponse.json({ error: "Too many requests. Try again later." }, { status: 429 });

  const otp = generateOtp();
  await storeOtp(mobile, otp);
  await sendOtpSms(mobile, otp);

  return NextResponse.json({ ok: true });
}
