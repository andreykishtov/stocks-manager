# Simple Trader (TypeScript)

Minimal local-only LLM trader for a stock. Fetches stock data from Alpha Vantage, asks an LLM for a decision (BUY/SELL/HOLD), and optionally calls a trade endpoint. Designed to be as small as possible but easy to scale.

## Quick Start

- Copy `.env.example` to `.env` and fill your keys
- Ensure Node.js 18+ (ESM + fetch compat)
- Install deps and start

```bash
npm install
npm run start
```

By default, runs one immediate cycle then every 2 minutes. Trades are dry-run (`DRY_RUN=true`). Set `DRY_RUN=false` to actually call the trade endpoint.

## Files

- `src/config.ts`: symbols, intervals, defaults, flags
- `src/data.ts`: stock data fetcher (Alpha Vantage wrapper)
- `src/alphavantage.ts`: minimal Alpha Vantage client + helpers
- `src/prompt.ts`: small, stable prompt that requires strict JSON
- `src/trader.ts`: main loop, LLM call, JSON parsing, idempotency, trade call

## Environment

- `GOOGLE_API_KEY`: Google Gemini key (Vercel AI SDK). Also accepted: `GOOGLE_GENERATIVE_AI_API_KEY` or `GEMINI_API_KEY`.
- `ALPHA_VANTAGE_API_KEY`: your Alpha Vantage API key
- `ALPHA_VANTAGE_BASE`: optional, defaults to `https://www.alphavantage.co/query`
- `ALPHA_VANTAGE_FUNCTION`: which endpoint to use for fetching series (`TIME_SERIES_DAILY` | `TIME_SERIES_INTRADAY` | `GLOBAL_QUOTE`). Defaults to `TIME_SERIES_DAILY`.
- `ALPHA_VANTAGE_INTERVAL`: for intraday/indicators (e.g., `5min`). Defaults to `5min`.
- `ALPHA_VANTAGE_OUTPUTSIZE`: `compact` or `full` for time series. Defaults to `compact`.
- `SYMBOLS`: comma-separated symbols (start with one, e.g. `NVDA`)
- `LOOP_MS`: loop interval in ms (default 120000)
- `DRY_RUN`: `true` to skip real trades
- `DEFAULT_QTY`: fallback size when the LLM omits qty

### Model ID

Set `MODEL_ID` to a supported Gemini model. Default is `gemini-1.5-flash-latest`. Other examples: `gemini-1.5-flash-8b`, `gemini-1.5-pro-latest`.

### List available Gemini models

Use your API key to query Google's v1 ListModels endpoint:

- `npm run list:models`

This prints a table with:
- `name`: the ID to put in `MODEL_ID` (without `models/`)
- `displayName`: human-friendly label
- `supports(generateContent)`: whether you can call text generation
- token limits

After picking a model, set `MODEL_ID` in `.env`, for example:

```
MODEL_ID=gemini-1.5-flash-8b
```

### Auto-select model on startup

By default, the app lists models on startup and picks the first model that supports `generateContent`:

- Control with `AUTO_SELECT_MODEL=true|false` (default: true)
- When enabled, it logs all available models once and then uses the first suitable one, ignoring `MODEL_ID`.

### Optional: trade backend

If you want to execute trades (when `DRY_RUN=false`), set:

- `INTERACTIVE_ISRAEL_BASE`: trade API base (placeholder in this repo)
- `INTERACTIVE_ISRAEL_API_KEY`: trade API key

## Notes

- LLM output is enforced to strict JSON; parser tolerates minor formatting errors.
- Simple idempotency guard prevents repeating the same action back-to-back per symbol.
- The trade endpoint and payload are placeholders; update to match your broker's API.
- Alpha Vantage free tier enforces rate limits; this app queries once per symbol per loop.
