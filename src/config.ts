export const LOOP_MS = Number(process.env.LOOP_MS ?? 2 * 60 * 1000); // default 2 minutes

export const DRY_RUN = (process.env.DRY_RUN ?? "true").toLowerCase() === "true";
export const DEFAULT_QTY = Number(process.env.DEFAULT_QTY ?? 10);

// Allow comma-separated symbols in env; default to one stock for simplicity
export const SYMBOLS: string[] = (process.env.SYMBOLS ?? "AAPL")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

export const BASE_URL =
  process.env.INTERACTIVE_ISRAEL_BASE ?? "https://api.interactive-israel.com";
export const API_KEY = process.env.INTERACTIVE_ISRAEL_API_KEY ?? "";

// Vercel AI SDK (Google) model id
export const MODEL_ID = process.env.MODEL_ID ?? "models/gemini-1.5-flash";

export type LastAction = "BUY" | "SELL" | "HOLD" | null;
export const lastAction: Record<string, LastAction> = {};

