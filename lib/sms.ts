export async function sendOtpSms(mobile: string, otp: string) {
  if (process.env.RESULT_SOURCE === "mock") {
    console.log(`[mock SMS] OTP for ${mobile} is ${otp}`);
    return;
  }
  const res = await fetch("https://control.msg91.com/api/v5/flow/", {
    method: "POST",
    headers: { "Content-Type": "application/json", authkey: process.env.MSG91_AUTHKEY! },
    body: JSON.stringify({
      template_id: process.env.MSG91_TEMPLATE_ID,
      sender: process.env.MSG91_SENDER_ID,
      recipients: [{ mobiles: `91${mobile}`, otp }],
    }),
  });
  if (!res.ok) throw new Error(`SMS failed: ${res.status}`);
}
