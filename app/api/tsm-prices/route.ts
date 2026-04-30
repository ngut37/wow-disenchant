import { NextResponse } from "next/server";

const TSM_AH_URL = "https://pricing-api.tradeskillmaster.com/ah/559";

type TsmRelayRequest = {
  token?: string;
};

const stripBearerPrefix = (raw: string): string => {
  const trimmed = raw.trim();
  if (trimmed.toLowerCase().startsWith("bearer ")) {
    return trimmed.slice(7).trim();
  }
  return trimmed;
};

export async function POST(request: Request) {
  let body: TsmRelayRequest;
  try {
    body = (await request.json()) as TsmRelayRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const token = typeof body.token === "string" ? stripBearerPrefix(body.token) : "";
  if (token.length === 0) {
    return NextResponse.json({ error: "Missing TSM access token." }, { status: 400 });
  }

  const upstream = await fetch(TSM_AH_URL, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });

  if (!upstream.ok) {
    if (upstream.status === 401 || upstream.status === 403) {
      return NextResponse.json(
        { error: "TSM rejected the access token (check it on tradeskillmaster.com)." },
        { status: upstream.status },
      );
    }
    if (upstream.status === 429) {
      return NextResponse.json(
        { error: "TSM rate limit reached (100 requests / 24h)." },
        { status: 429 },
      );
    }
    return NextResponse.json(
      { error: `TSM request failed (${upstream.status}).` },
      { status: upstream.status },
    );
  }

  const rows = await upstream.json();
  return NextResponse.json(rows, {
    headers: { "Cache-Control": "no-store" },
  });
}
