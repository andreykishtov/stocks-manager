# Simple Trader (TypeScript)

Minimal local-only LLM trader for a stock. Fetches stock data, asks an LLM for a decision (BUY/SELL/HOLD), and optionally calls a trade endpoint. Designed to be as small as possible but easy to scale.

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
- `src/data.ts`: stock data fetcher (adjust URL to your API docs)
- `src/prompt.ts`: small, stable prompt that requires strict JSON
- `src/trader.ts`: main loop, LLM call, JSON parsing, idempotency, trade call

## Environment

- `GOOGLE_API_KEY`: Google Gemini key (Vercel AI SDK)
- `INTERACTIVE_ISRAEL_API_KEY`: data/trade API key
- `INTERACTIVE_ISRAEL_BASE`: base URL for Interactive Israel API
- `SYMBOLS`: comma-separated symbols (start with one, e.g. `AAPL`)
- `LOOP_MS`: loop interval in ms (default 120000)
- `DRY_RUN`: `true` to skip real trades
- `DEFAULT_QTY`: fallback size when the LLM omits qty

## Notes

- LLM output is enforced to strict JSON; parser tolerates minor formatting errors.
- Simple idempotency guard prevents repeating the same action back-to-back per symbol.
- The trade endpoint and payload are placeholders; update to match your broker's API.

