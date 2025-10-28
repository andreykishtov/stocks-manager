import { generateText } from "ai";
import { SYMBOLS, LOOP_MS, ALPHA_KEY, GOOGLE_API_KEY } from "../config.js";
import { fetchStockData } from "../data.js";
import { buildPrompt } from "../prompt.js";
import { parseDecision } from "./parseDecision.js";
import { executeTrade } from "./executeTrade.js";
import { getModel } from "./model.js";

let invocation = 0;
const startedAt = Date.now();
let running = false;

export async function tick(): Promise<void> {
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

      const { text } = await generateText({ model: getModel(), prompt });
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

export function schedule(next: () => Promise<void>) {
  setInterval(next, LOOP_MS);
}

