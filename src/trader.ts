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
  ALPHA_KEY,
  GOOGLE_API_KEY,
  AUTO_SELECT_MODEL,
} from "./config.js";
import { fetchStockData } from "./data.js";
import { buildPrompt } from "./prompt.js";

type Action = "BUY" | "SELL" | "HOLD";
type Decision = { action: Action; qty: number; reason: string };

if (!GOOGLE_API_KEY) {
  console.error("Missing GOOGLE_API_KEY in environment.");
  process.exit(1);
}
if (!ALPHA_KEY) {
  console.error("Missing ALPHA_VANTAGE_API_KEY in environment.");
  process.exit(1);
}

// Ensure the AI SDK sees the key even if it only checks the standard env var
if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && GOOGLE_API_KEY) {
  process.env.GOOGLE_GENERATIVE_AI_API_KEY = GOOGLE_API_KEY;
}
// Sanitize model id (strip old "models/" prefix if provided)
const resolvedModelId = (MODEL_ID || "").replace(/^models\//, "");
// Prefer GA API v1 for better model coverage; pass apiKey explicitly
let model: any;

async function listModelsAndSelectFirst(): Promise<string> {
  const url = "https://generativelanguage.googleapis.com/v1/models";
  const res = await fetch(url, {
    headers: { "x-goog-api-key": GOOGLE_API_KEY },
    timeout: 15000 as any,
  });
  if (!res.ok) throw new Error(`ListModels ${res.status}`);
  const json: any = await res.json();
  const models: any[] = Array.isArray(json.models) ? json.models : [];
  // Log all available model names once on startup
  const names = models.map((m) => String(m.name || "").replace(/^models\//, ""));
  console.log(`Available models (${names.length}):`);
  for (const n of names) console.log(`- ${n}`);
  // Pick the first that supports generateContent; fallback to first entry
  const firstGen = models.find((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent"));
  const chosen = firstGen ?? models[0];
  if (!chosen) throw new Error("No models returned by ListModels");
  return String(chosen.name || "").replace(/^models\//, "");
}

async function initModel(): Promise<void> {
  // Ensure env var the provider recognizes is set
  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY && GOOGLE_API_KEY) {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = GOOGLE_API_KEY;
  }

  let resolvedModelId = (MODEL_ID || "").replace(/^models\//, "");
  if (AUTO_SELECT_MODEL) {
    try {
      resolvedModelId = await listModelsAndSelectFirst();
    } catch (e) {
      console.warn("ListModels failed; falling back to configured MODEL_ID.");
    }
  }
  model = google(resolvedModelId, { apiKey: GOOGLE_API_KEY, apiVersion: "v1" });
  console.log(`Using model: ${resolvedModelId} (v1)`);
}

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
      console.log(`AI raw output for ${symbol}:`, (text ?? "").trim());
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
  await initModel();
  await tick();
  setInterval(tick, LOOP_MS);
})();
