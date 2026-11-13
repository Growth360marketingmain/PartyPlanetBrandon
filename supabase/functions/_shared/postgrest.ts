// Safe value quoting for PostgREST filter strings (.or(), .filter()).
// Values are wrapped in double quotes with backslashes and quotes escaped, so
// caller input can never close the value and inject another predicate.
export const pgQuote = (v: string) => `"${String(v).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;

export const pgList = (vals: string[]) => vals.map(pgQuote).join(",");

/** Strip PostgREST syntax characters from a free-text search term. */
export const pgSearchTerm = (v: string) => String(v).replace(/[%*,()"\\]/g, " ").replace(/\s+/g, " ").trim();
