import { NextResponse } from "next/server";

export async function GET() {
  const widgetId = process.env.MSG91_WIDGET_ID;
  const tokenAuth = process.env.MSG91_WIDGET_TOKEN;

  if (!widgetId || !tokenAuth) {
    return NextResponse.json(
      { error: "MSG91 mobile OTP is not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }

  return NextResponse.json(
    { widgetId, tokenAuth },
    { headers: { "Cache-Control": "no-store" } },
  );
}
