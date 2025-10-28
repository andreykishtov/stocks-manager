import fetch from "node-fetch";
import { google } from "@ai-sdk/google";
import { GOOGLE_API_KEY, MODEL_ID, AUTO_SELECT_MODEL } from "../config.js";

let model: any;

async function listModelsAndSelectFirst(): Promise<string> {
  const url = "https://generativelanguage.googleapis.com/v1/models";
  const res = await fetch(url, {
    headers: { "x-goog-api-key": GOOGLE_API_KEY },
    timeout: 15000,
  } as any);
  if (!res.ok) throw new Error(`ListModels ${res.status}`);
  const json: any = await res.json();
  const models: any[] = Array.isArray(json.models) ? json.models : [];
  const names = models.map((m) => String(m.name || "").replace(/^models\//, ""));
  console.log(`Available models (${names.length}):`);
  for (const n of names) console.log(`- ${n}`);
  const firstGen = models.find(
    (m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes("generateContent")
  );
  const chosen = firstGen ?? models[0];
  if (!chosen) throw new Error("No models returned by ListModels");
  return String(chosen.name || "").replace(/^models\//, "");
}

export async function initModel(): Promise<void> {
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
  model = google(resolvedModelId);
  console.log(`Using model: ${resolvedModelId} (v1)`);
}

export function getModel() {
  if (!model) throw new Error("Model not initialized");
  return model;
}
