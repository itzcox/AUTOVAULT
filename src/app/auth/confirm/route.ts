import { type NextRequest, NextResponse } from "next/server";
import { sessionClient } from "@/lib/supabase/server";

export async function GET(request: NextRequest) {
  const tokenHash = request.nextUrl.searchParams.get("token_hash");
  const client = await sessionClient({ writable: true });
  const result = tokenHash && client
    ? await client.auth.verifyOtp({ type: "email", token_hash: tokenHash })
    : null;
  const url = request.nextUrl.clone();
  url.pathname = "/account";
  url.search = result && !result.error ? "" : "?status=confirm-error";
  return NextResponse.redirect(url);
}
