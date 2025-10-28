export const LOOP_MS = Number(process.env.LOOP_MS ?? 2 * 60 * 1000); // default 2 minutes

export const DRY_RUN = (process.env.DRY_RUN ?? "true").toLowerCase() === "true";
export const DEFAULT_QTY = Number(process.env.DEFAULT_QTY ?? 10);

// Allow comma-separated symbols in env; default to one stock for simplicity
export const SYMBOLS: string[] = (process.env.SYMBOLS ?? "AAPL")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

// Alpha Vantage configuration
export const ALPHA_BASE =
  process.env.ALPHA_VANTAGE_BASE ?? "https://www.alphavantage.co/query";
export const ALPHA_KEY = process.env.ALPHA_VANTAGE_API_KEY ?? "";
// Which Alpha Vantage function to call for fetchStockData (default: TIME_SERIES_DAILY)
export const ALPHA_FUNCTION =
  process.env.ALPHA_VANTAGE_FUNCTION ?? "TIME_SERIES_DAILY";
// Some functions (e.g., INTRADAY, indicators) require interval. Default to 5min.
export const ALPHA_INTERVAL = process.env.ALPHA_VANTAGE_INTERVAL ?? "5min";
// Output size for time series: compact | full
export const ALPHA_OUTPUTSIZE =
  process.env.ALPHA_VANTAGE_OUTPUTSIZE ?? "compact";

// Vercel AI SDK (Google) model id
// Use public Generative Language model IDs (no `models/` prefix)
export const MODEL_ID = process.env.MODEL_ID ?? "gemini-1.5-flash-latest";
export const GOOGLE_API_KEY =
  process.env.GOOGLE_API_KEY ||
  process.env.GOOGLE_GENERATIVE_AI_API_KEY ||
  process.env.GEMINI_API_KEY ||
  "";

export const AUTO_SELECT_MODEL =
  (process.env.AUTO_SELECT_MODEL ?? "true").toLowerCase() === "true";

export type LastAction = "BUY" | "SELL" | "HOLD" | null;
export const lastAction: Record<string, LastAction> = {};

// Existing trading backend (kept for trade execution)
export const BASE_URL =
  process.env.INTERACTIVE_ISRAEL_BASE ?? "https://api.interactive-israel.com";
export const API_KEY = process.env.INTERACTIVE_ISRAEL_API_KEY ?? "";
import "dotenv/config";
