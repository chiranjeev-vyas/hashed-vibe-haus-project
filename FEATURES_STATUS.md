# Feature status – what works and what doesn’t

Quick reference for the Intelligence & Outreach Engine.  
**Required env:** `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `ANTHROPIC_API_KEY` (see API_KEYS.md).

---

## ✅ Working (with required env)

| Feature | Where | Notes |
|--------|--------|------|
| **Pipeline view** | Sidebar → Pipeline | Table of leads (entity + wrapper + stage). Filter by team, search. Click row → Lead detail. |
| **Lead detail** | Click pipeline row | Stage dropdown, owner, notes, “Re-research”, outreach history. |
| **Research & add company** | Research Hub → “Add new lead” | Company name (required) + optional website + optional Twitter. Saves entity + pipeline. **With ANTHROPIC_API_KEY:** full ingestion + AI insights + suggested contacts. **Without:** minimal entity + pipeline only. |
| **Add by Twitter handles (Social API)** | Research Hub → “Add by Twitter handles” | One or more handles (comma/space). **Requires SOCIALAPI_API_KEY.** Fetches from Social API, saves each as entity + pipeline. |
| **Lead Gen** | Sidebar → Lead Gen | Search existing entities, “Add to pipeline”. |
| **Outreach** | Sidebar → Outreach | List outreach; filter by wrapper/status; save new outreach (draft/sent). |
| **Daily Summary** | Sidebar → Daily Summary | Outreach list. |
| **Entities list & search** | Research Hub (top search) | Filters entities; “Add new lead” and “Add by Twitter handles” below. |
| **Luma events (saved)** | Research Hub → Luma events | Company name → show events already in DB (scraped, last 12 months). |
| **Luma events (fetch & save)** | Research Hub → Luma events → Fetch & save | **Requires LUMA_API_KEY.** Fetches for company, saves to DB. |
| **DB test** | Sidebar link /api/db-test | Insert → read → delete one entity (checks Supabase). |
| **Status** | /api/status | Shows required/optional env and DB connection. |

---

## ⚠️ Depends on optional API keys

| Feature | Key(s) | If missing |
|--------|--------|------------|
| **Full research (website, Google, Twitter, AI insights)** | ANTHROPIC_API_KEY, plus optional: FIRECRAWL, SERPAPI, TWITTER_BEARER_TOKEN or SOCIALAPI_API_KEY, PROXYCURL, GITHUB, LUMA | Research still saves company, but no AI overview/fit_score/suggested contacts; Twitter/website/Google may be empty. |
| **Twitter in research** | TWITTER_BEARER_TOKEN **or** SOCIALAPI_API_KEY | No Twitter profile/tweets in research. SOCIALAPI preferred when set. |
| **Add by Twitter handles** | SOCIALAPI_API_KEY | Endpoint and UI show error; feature disabled. |
| **Website scrape** | FIRECRAWL_API_KEY | Fallback to Jina Reader (no key needed). |
| **Google search in research** | SERPAPI_API_KEY | No Google results in research. |
| **Company enrichment (Proxycurl)** | PROXYCURL_API_KEY | No LinkedIn/company enrichment. |
| **GitHub org/repos** | GITHUB_TOKEN | Lower rate limit or no GitHub data. |
| **Luma fetch & save** | LUMA_API_KEY | Cannot fetch Luma events for company; saved events (from DB) still show. |

---

## 🔌 API routes (backend)

| Route | Method | Purpose |
|-------|--------|--------|
| /api/status | GET | Env + DB status |
| /api/db-test | GET | DB insert/read/delete test |
| /api/entities | GET | List entities (?search=) |
| /api/entities/[id] | GET | Single entity + people, outreach, pipeline |
| /api/entities/[id] | POST | Re-research entity (AI insights) |
| /api/entities/export | GET | CSV export |
| /api/pipeline | GET | Pipeline rows |
| /api/pipeline | POST | Add entity to pipeline |
| /api/pipeline/[id] | PATCH | Update stage/owner/notes |
| /api/research | POST | Add company (name, website?, twitterHandle?) |
| /api/twitter/fetch-and-save | POST | Handles → Social API → save entities (needs SOCIALAPI_API_KEY) |
| /api/outreach | GET | All outreach |
| /api/outreach/save | POST | Save outreach (draft/sent) |
| /api/outreach/draft | POST | AI draft (needs ANTHROPIC_API_KEY) |
| /api/luma/events | GET | Luma events (?company=) |
| /api/luma/events/saved | GET | Saved events by company |
| /api/luma/events/for-company | GET | Fetch Luma for company (LUMA_API_KEY) |
| /api/luma/events/save | POST | Save Luma events to DB |
| /api/proposals/generate | POST | AI proposal (ANTHROPIC_API_KEY) |
| /api/outreach/pitch-suggestions | POST | AI pitch suggestions |
| /api/outreach/generate-followup | POST | AI follow-up |
| /api/commissions | GET/POST | Commissions (optional table) |
| /api/inngest | * | Inngest webhooks (optional) |

---

## ❌ Not implemented / out of scope (MVP)

- **Auth:** No login; app is open for whoever has the URL.
- **Rate limiting:** No global rate limits on API routes.
- **Twitter API only (no Social API):** If SOCIALAPI_API_KEY is not set, “Add by Twitter handles” does nothing (Twitter API is used only inside “Research” for a single optional handle).
- **Bulk re-research:** No “re-research all” for pipeline.
- **Email sending:** Outreach is stored as draft/sent; no actual email/LinkedIn/Twitter DM sending from the app.

---

## Summary

- **Core flow works** with Supabase + ANTHROPIC_API_KEY: add company (or by Twitter handles with SOCIALAPI_API_KEY) → pipeline → outreach tracking.
- **Optional keys** improve research (Twitter, website, Google, Proxycurl, GitHub, Luma) and enable “Add by Twitter handles” (Social API).
- Check **GET /api/status** in the browser to see which env vars are set.
