import { NextResponse } from "next/server";
import { hardwarePriceTracker } from "@/lib/hardwarePrices";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    count: hardwarePriceTracker.length,
    items: hardwarePriceTracker,
  });
}
