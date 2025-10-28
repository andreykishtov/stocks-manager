import { DEFAULT_QTY } from "../config.js";
import type { Decision, Action } from "./types.js";

export function parseDecision(text: string): Decision {
  const match = text.match(/\{[\s\S]*\}/);
  let json: any;
  try {
    json = JSON.parse(match ? match[0] : text);
  } catch {
    json = {};
  }

  const raw = String(json.action || "HOLD").toUpperCase();
  const action: Action = raw === "BUY" ? "BUY" : raw === "SELL" ? "SELL" : "HOLD";

  let qty = Number.isFinite(Number(json.qty)) ? Math.max(0, Math.floor(Number(json.qty))) : 0;
  if (action === "HOLD") qty = 0;
  if ((action === "BUY" || action === "SELL") && qty <= 0) qty = DEFAULT_QTY;

  const reason = typeof json.reason === "string" ? json.reason : "no reason";
  return { action, qty, reason };
}

