import fetch from "node-fetch";
import { DRY_RUN, BASE_URL, API_KEY, lastAction } from "../config.js";
import type { Decision } from "./types.js";

export async function executeTrade(symbol: string, decision: Decision): Promise<string> {
  if (decision.action === "HOLD" || decision.qty <= 0) return "No trade (HOLD).";
  if (DRY_RUN) return `DRY-RUN: would ${decision.action} ${decision.qty} ${symbol}`;

  if (lastAction[symbol] === decision.action) {
    return `Skipped duplicate ${decision.action} for ${symbol}`;
  }

  const url = `${BASE_URL}/trade`;
  const payload = { symbol, side: decision.action, quantity: decision.qty, key: API_KEY };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    timeout: 15_000,
  } as any);

  if (!res.ok) return `Trade failed ${res.status}`;
  lastAction[symbol] = decision.action;
  const out = await res.json().catch(() => ({}));
  return `Trade OK: ${JSON.stringify(out)}`;
}
