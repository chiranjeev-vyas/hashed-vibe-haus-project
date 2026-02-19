import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import { scrapeLumaEventsByCompany } from "@/lib/ingestion/luma-scraper";

/**
 * GET /api/luma/events/for-company?company=MyCompany
 * Uses only the company name from the API call (no hardcoded links):
 * 1. Return saved events from DB if any.
 * 2. Else discover Luma links via search for this company, scrape, save to DB, return.
 */
export async function GET(request: Request) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || !process.env.SUPABASE_SERVICE_ROLE_KEY?.trim()) {
    return NextResponse.json({ error: "Database not configured" }, { status: 500 });
  }

  const { searchParams } = new URL(request.url);
  const company = searchParams.get("company")?.trim();

  if (!company) {
    return NextResponse.json(
      { error: "Query param 'company' required" },
      { status: 400 }
    );
  }

  const { data: saved, error: savedError } = await supabase
    .from("luma_events")
    .select("*")
    .ilike("company_name", `%${company}%`)
    .order("start_at", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (savedError) {
    return NextResponse.json({ error: savedError.message }, { status: 500 });
  }

  if (saved?.length) {
    return NextResponse.json(saved);
  }

  let entityId: string | null = null;
  const { data: entity } = await supabase
    .from("entities")
    .select("id")
    .ilike("name", company)
    .limit(1)
    .maybeSingle();
  if (entity?.id) entityId = entity.id;

  try {
    const events = await scrapeLumaEventsByCompany(company);
    const rows = events
      .filter((e) => e?.url?.trim())
      .map((e) => ({
        company_name: company,
        entity_id: entityId,
        title: (e.title ?? "").trim() || "Event",
        url: e.url.trim(),
        event_date: e.date ?? null,
        start_at: e.startAt ?? null,
        description: e.description ?? null,
        snippet: e.snippet ?? null,
        source_url: e.url.trim(),
      }));

    if (rows.length) {
      const { data: inserted, error: insertError } = await supabase
        .from("luma_events")
        .insert(rows)
        .select("*");
      if (insertError) {
        return NextResponse.json({ error: insertError.message }, { status: 500 });
      }
      return NextResponse.json(inserted ?? rows);
    }

    return NextResponse.json([]);
  } catch (e) {
    return NextResponse.json(
      { error: "Scrape failed", details: String(e) },
      { status: 500 }
    );
  }
}
