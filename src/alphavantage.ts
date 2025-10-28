import fetch from "node-fetch";
import {
  ALPHA_BASE,
  ALPHA_KEY,
  ALPHA_FUNCTION,
  ALPHA_INTERVAL,
  ALPHA_OUTPUTSIZE,
} from "./config.js";

type QueryParams = Record<string, string | number | boolean | undefined>;

function toQuery(params: QueryParams): string {
  const sp = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined) continue;
    sp.set(k, String(v));
  }
  return sp.toString();
}

export async function avGet(params: QueryParams) {
  if (!ALPHA_KEY) throw new Error("Missing ALPHA_VANTAGE_API_KEY");
  const query = toQuery({ ...params, apikey: ALPHA_KEY });
  const url = `${ALPHA_BASE}?${query}`;

  const res = await fetch(url, { timeout: 15_000 as any });
  if (!res.ok) throw new Error(`AlphaVantage ${res.status}`);

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("text/csv") || (params.datatype && String(params.datatype).toLowerCase() === "csv")) {
    return res.text();
  }
  return res.json();
}

// Convenience wrappers (minimal set used by this app)
export async function getDaily(symbol: string, opts?: { outputsize?: "compact" | "full"; datatype?: "json" | "csv" }) {
  return avGet({
    function: "TIME_SERIES_DAILY",
    symbol,
    outputsize: opts?.outputsize ?? ALPHA_OUTPUTSIZE,
    datatype: opts?.datatype ?? "json",
  });
}

export async function getIntraday(symbol: string, opts?: { interval?: string; adjusted?: boolean; outputsize?: "compact" | "full"; extended_hours?: boolean; month?: string; datatype?: "json" | "csv" }) {
  return avGet({
    function: "TIME_SERIES_INTRADAY",
    symbol,
    interval: opts?.interval ?? ALPHA_INTERVAL,
    adjusted: opts?.adjusted ?? true,
    extended_hours: opts?.extended_hours ?? true,
    month: opts?.month,
    outputsize: opts?.outputsize ?? ALPHA_OUTPUTSIZE,
    datatype: opts?.datatype ?? "json",
  });
}

export async function getGlobalQuote(symbol: string, opts?: { datatype?: "json" | "csv" }) {
  return avGet({ function: "GLOBAL_QUOTE", symbol, datatype: opts?.datatype ?? "json" });
}

export async function symbolSearch(keywords: string, opts?: { datatype?: "json" | "csv" }) {
  return avGet({ function: "SYMBOL_SEARCH", keywords, datatype: opts?.datatype ?? "json" });
}

// The app-level helper used by src/data.ts; uses env defaults to choose function
export async function fetchSeriesForSymbol(symbol: string) {
  const fn = (ALPHA_FUNCTION || "TIME_SERIES_DAILY").toUpperCase();
  switch (fn) {
    case "GLOBAL_QUOTE":
      return getGlobalQuote(symbol);
    case "TIME_SERIES_INTRADAY":
      return getIntraday(symbol);
    case "TIME_SERIES_DAILY":
    default:
      return getDaily(symbol);
  }
}

