import "dotenv/config";
import fetch from "node-fetch";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import {
  LOOP_MS,
  DRY_RUN,
  DEFAULT_QTY,
  SYMBOLS,
  BASE_URL,
  API_KEY,
  MODEL_ID,
  lastAction,
} from "./config.js";
import { fetchStockData } from "./data.js";
import { buildPrompt } from "./prompt.js";

type Action = "BUY" | "SELL" | "HOLD";
type Decision = { action: Action; qty: number; reason: string };

if (!process.env.GOOGLE_API_KEY) {
  console.error("Missing GOOGLE_API_KEY in environment.");
  process.exit(1);
}
if (!API_KEY) {
  console.error("Missing INTERACTIVE_ISRAEL_API_KEY in environment.");
  process.exit(1);
}

const model = google(MODEL_ID);

let invocation = 0;
const startedAt = Date.now();
let running = false; // simple mutex to avoid overlapping ticks

function parseDecision(text: string): Decision {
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

async function executeTrade(symbol: string, decision: Decision): Promise<string> {
  if (decision.action === "HOLD" || decision.qty <= 0) return "No trade (HOLD).";
  if (DRY_RUN) return `DRY-RUN: would ${decision.action} ${decision.qty} ${symbol}`;

  // Skip duplicate consecutive actions per symbol (idempotency-lite)
  if (lastAction[symbol] === decision.action) {
    return `Skipped duplicate ${decision.action} for ${symbol}`;
  }

  const url = `${BASE_URL}/trade`;
  const payload = { symbol, side: decision.action, quantity: decision.qty, key: API_KEY };

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    timeout: 15_000 as any,
  });

  if (!res.ok) return `Trade failed ${res.status}`;
  lastAction[symbol] = decision.action;
  const out = await res.json().catch(() => ({}));
  return `Trade OK: ${JSON.stringify(out)}`;
}

async function tick(): Promise<void> {
  if (running) {
    console.log("Previous tick still running; skip.");
    return;
  }
  running = true;
  invocation += 1;

  const when = new Date().toISOString();
  console.log(`\n[${when}] Invocation #${invocation}`);

  try {
    for (const symbol of SYMBOLS) {
      console.log(`— ${symbol}: fetching data`);
      const data = await fetchStockData(symbol);

      const prompt = buildPrompt({ startedAt, invocation, symbol, stockData: data });

      const { text } = await generateText({ model, prompt });
      const decision = parseDecision((text ?? "").trim());
      console.log(`Decision for ${symbol}: ${decision.action} x${decision.qty} — ${decision.reason}`);

      const result = await executeTrade(symbol, decision);
      console.log(result);
    }
  } catch (e: any) {
    console.error("Tick error:", e?.message || e);
  } finally {
    running = false;
  }
}

(async () => {
  await tick();
  setInterval(tick, LOOP_MS);
})();

