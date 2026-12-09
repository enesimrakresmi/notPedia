export const MAX_RESEARCH_SOURCES = 5;

export type OutputLanguage = "tr" | "en" | "de" | "fr" | "es" | "source";

export interface ResearchSource {
  title: string;
  url: string;
  language: string;
}

export interface TokenUsage {
  promptTokens?: number;
  completionTokens?: number;
  totalTokens?: number;
}

export interface AvailableModel {
  id: string;
  name: string;
  provider?: string;
  description?: string;
  capabilities: string[];
  contextWindow?: number;
  profile: string;
  profileSource: "provider" | "capabilities" | "estimated" | "unavailable";
}

export interface SummarizeRequest {
  sources: string[];
  model: string;
  question?: string;
  outputLanguage: OutputLanguage;
}

export interface SummarizeResponse {
  success: boolean;
  title: string;
  sources: ResearchSource[];
  outputLanguage: string;
  markdown: string;
  isComplete: boolean;
  model?: string;
  modelName?: string;
  usage?: TokenUsage | null;
  characterCount?: number;
  wordCount?: number;
  error?: string;
  details?: string;
}

export interface WikipediaParsedUrl {
  isValid: boolean;
  language: string;
  title: string;
  rawUrl: string;
}

export interface WikipediaArticleData {
  title: string;
  language: string;
  canonicalUrl: string;
  extract: string;
  pageId: number;
}

export interface OpenAiChatCompletionResponse {
  id?: string;
  choices?: Array<{
    message?: {
      role: string;
      content: string;
    };
    finish_reason?: string;
  }>;
  error?: {
    message?: string;
    code?: string | number;
    type?: string;
  };
}

export type ResearchStreamEvent =
  | { type: "status"; phase: "article" | "generation" }
  | {
      type: "metadata";
      title: string;
      sources: ResearchSource[];
      outputLanguage: OutputLanguage;
      model: string;
      modelName: string;
    }
  | { type: "delta"; text: string }
  | {
      type: "done";
      characterCount: number;
      wordCount: number;
      usage: TokenUsage | null;
    }
  | { type: "error"; message: string };

export interface AvailableModelsResponse {
  models: AvailableModel[];
  defaultModel: string | null;
  error?: string;
}
