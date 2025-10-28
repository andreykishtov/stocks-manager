import { fetchSeriesForSymbol } from "./alphavantage.js";

export async function fetchStockData(symbol: string): Promise<any> {
  // Delegate to Alpha Vantage using env-configured function
  return fetchSeriesForSymbol(symbol);
}
