import axios from "axios";

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatCompletionChoice {
  index: number;
  message: ChatMessage;
  finish_reason: string;
}

export interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: ChatCompletionChoice[];
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export const DEFAULT_MODEL = "deepseek-chat";
export const DEFAULT_BASE_URL = "https://api.deepseek.com";

/**
 * The API reports errors as `{ error: { message, type, code } }`, so reading
 * `error` directly stringifies to "[object Object]".
 */
function toErrorMessage(error: any): string {
  const apiError = error?.response?.data?.error;

  if (typeof apiError === "string") {
    return apiError;
  }

  return apiError?.message ?? error?.message ?? "Unknown DeepSeek API error";
}

export default class DeepSeek {
  private apiKey: string;
  private baseURL: string;

  constructor(apiKey: string, baseURL: string = DEFAULT_BASE_URL) {
    if (!apiKey) {
      throw new Error("A DeepSeek API key is required.");
    }

    this.apiKey = apiKey;
    this.baseURL = baseURL.replace(/\/+$/, "");
  }

  private async request<T>(endpoint: string, payload: unknown): Promise<T> {
    try {
      const response = await axios.post<T>(`${this.baseURL}/${endpoint}`, payload, {
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
        },
      });

      return response.data;
    } catch (error: any) {
      throw new Error(toErrorMessage(error));
    }
  }

  public async chatCompletion(
    messages: ChatMessage[],
    model: string = DEFAULT_MODEL
  ): Promise<ChatCompletionResponse> {
    return this.request<ChatCompletionResponse>("chat/completions", { messages, model });
  }

  /**
   * @deprecated The DeepSeek API exposes no `edit` endpoint, so this always
   * fails. Pass your instruction to {@link chatCompletion} instead. Scheduled
   * for removal in the next major version.
   */
  public async edit(input: string, instruction: string): Promise<unknown> {
    return this.request("edit", { input, instruction });
  }

  /**
   * @deprecated The DeepSeek API exposes no `search` endpoint, so this always
   * fails. Scheduled for removal in the next major version.
   */
  public async search(query: string): Promise<unknown> {
    return this.request("search", { query });
  }
}
