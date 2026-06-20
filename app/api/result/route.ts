import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { getResult } from "@/lib/results";

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "Not verified" }, { status: 401 });

  const result = await getResult(session.regNo);
  if (!result) return NextResponse.json({ error: "No result found" }, { status: 404 });

  return NextResponse.json({ result });
}
