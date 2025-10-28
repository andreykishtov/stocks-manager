export type Action = "BUY" | "SELL" | "HOLD";
export type Decision = { action: Action; qty: number; reason: string };

