import { NextResponse } from "next/server";
import { listAvailableEvrenModels } from "@/lib/evren";
import { AvailableModelsResponse } from "@/lib/types";

export async function GET() {
  try {
    const models = await listAvailableEvrenModels();
    const preferredModel = process.env.EVREN_MODEL?.trim() || "auto";
    const defaultModel = models.some((model) => model.id === preferredModel)
      ? preferredModel
      : (models[0]?.id ?? null);

    return NextResponse.json<AvailableModelsResponse>(
      { models, defaultModel },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "EVREN model listesi alınamadı.";
    return NextResponse.json<AvailableModelsResponse>(
      { models: [], defaultModel: null, error: message },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}
