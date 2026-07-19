import { NextResponse } from "next/server";

import { checkServices } from "@/lib/verification/services";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const result = await checkServices();
  const status = result.status === "ok" ? 200 : 503;

  return NextResponse.json(
    {
      application: "DevRecall",
      timestamp: new Date().toISOString(),
      ...result,
    },
    { status },
  );
}
