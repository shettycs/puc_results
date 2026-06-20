import { NextRequest, NextResponse } from "next/server";
import { verifyOtp } from "@/lib/otp";
import { setSession } from "@/lib/session";

export async function POST(req: NextRequest) {
  const { regNo, mobile, otp } = await req.json();
  if (!/^\d{6}$/.test(otp ?? ""))
    return NextResponse.json({ error: "Enter the 6-digit code" }, { status: 400 });

  const r = await verifyOtp(mobile, otp);
  if (!r.ok) {
    const msg =
      r.reason === "expired"
        ? "Code expired — request a new one."
        : r.reason === "too_many"
        ? "Too many attempts. Request a new code."
        : "That code doesn't match.";
    return NextResponse.json({ error: msg }, { status: 401 });
  }

  await setSession(regNo);
  return NextResponse.json({ ok: true });
}
