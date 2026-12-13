import { NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const requestedNext = requestUrl.searchParams.get("next") ?? "/";
  const nextUrl = new URL(requestedNext, requestUrl.origin);
  const destination =
    nextUrl.origin === requestUrl.origin
      ? `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`
      : "/";

  if (code) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return NextResponse.redirect(
        new URL("/login?error=configuration", requestUrl.origin),
      );
    }

    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(new URL(destination, requestUrl.origin));
    }
  }

  return NextResponse.redirect(
    new URL("/login?error=authentication", requestUrl.origin),
  );
}
