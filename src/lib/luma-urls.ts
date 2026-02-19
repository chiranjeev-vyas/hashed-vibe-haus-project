/**
 * Luma links per company – backend only. Not exposed to frontend.
 * Add more entries as needed; keys are matched case-insensitively.
 */
const LUMA_URLS_BY_COMPANY: Record<string, string[]> = {
  polygon: [
    "https://luma.com/Polygonlabs",
    "https://luma.com/user/bfp",
  ],
  "polygon labs": [
    "https://luma.com/Polygonlabs",
    "https://luma.com/user/bfp",
  ],
  hashedemergent: [
    "https://lu.ma/hashedemergent",
    "https://lu.ma/HEMafrica",
  ],
};

function normalizeKey(name: string): string {
  return name.trim().toLowerCase();
}

export function getLumaUrlsForCompany(companyName: string): string[] | null {
  const key = normalizeKey(companyName);
  if (!key) return null;
  const exact = LUMA_URLS_BY_COMPANY[key];
  if (exact?.length) return exact;
  const match = Object.keys(LUMA_URLS_BY_COMPANY).find((k) => key.includes(k) || k.includes(key));
  return match ? LUMA_URLS_BY_COMPANY[match] : null;
}
