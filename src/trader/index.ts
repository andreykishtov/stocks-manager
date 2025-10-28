import "dotenv/config";
import { GOOGLE_API_KEY, ALPHA_KEY } from "../config.js";
import { initModel } from "./model.js";
import { tick, schedule } from "./tick.js";

if (!GOOGLE_API_KEY) {
  console.error("Missing GOOGLE_API_KEY in environment.");
  process.exit(1);
}
if (!ALPHA_KEY) {
  console.error("Missing ALPHA_VANTAGE_API_KEY in environment.");
  process.exit(1);
}

(async () => {
  await initModel();
  await tick();
  schedule(tick);
})();

