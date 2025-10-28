/**
 * Builds a concise, stable prompt that asks for strict JSON output.
 * Keep this short and consistent for reliable LLM behavior.
 */
export function buildPrompt(params: {
  startedAt: number;
  invocation: number;
  symbol: string;
  stockData: any;
}) {
  const now = new Date();
  const minutesSinceStart = Math.floor((Date.now() - params.startedAt) / 60000);

  return `You are a disciplined stock trading assistant.\nReturn STRICT JSON only. DO NOT include commentary.\n\nRUNTIME HEADER\n- Minutes since start: ${minutesSinceStart}\n- Current time (ISO): ${now.toISOString()}\n- Invocation #: ${params.invocation}\n- Symbol: ${params.symbol}\n\nINSTRUCTIONS\n- Use ONLY the provided data.\n- Decide one of: BUY, SELL, HOLD.\n- If HOLD, qty must be 0.\n- If BUY or SELL and qty is omitted or invalid, use default 10.\n- Output MUST be a single JSON object with keys: action, qty, reason.\n\nDATA (ordered oldest → newest when arrays are present)\n${JSON.stringify(params.stockData, null, 2)}\n\nOUTPUT FORMAT (strict JSON):\n{"action":"HOLD","qty":0,"reason":"waiting for better setup"}`.trim();
}

