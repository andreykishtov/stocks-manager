import fetch from "node-fetch";
import { API_KEY, BASE_URL } from "./config.js";

export async function fetchStockData(symbol: string): Promise<any> {
  if (!API_KEY) throw new Error("Missing INTERACTIVE_ISRAEL_API_KEY");
  const url = `${BASE_URL}/stocks/${encodeURIComponent(symbol)}?key=${encodeURIComponent(
    API_KEY
  )}`;

  const res = await fetch(url, { timeout: 15_000 as any });
  if (!res.ok) throw new Error(`Data API ${res.status} for ${symbol}`);
  return res.json();
}

