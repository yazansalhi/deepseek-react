import { useState } from "react";
import { useDeepSeek } from "./DeepSeekProvider";
import type { ChatMessage } from "./DeepSeek";

export type DeepSeekMethod = "chatCompletion" | "edit" | "search";

export interface DeepSeekParams {
  messages?: ChatMessage[];
  model?: string;
  input?: string;
  instruction?: string;
  query?: string;
}

export const useDeepSeekAPI = () => {
  const { client, model } = useDeepSeek();
  const [data, setData] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const callDeepSeek = async (method: DeepSeekMethod, params: DeepSeekParams = {}) => {
    if (!client) {
      setError("API client is not initialized");
      return undefined;
    }

    setLoading(true);

    try {
      let result: unknown;

      switch (method) {
        case "chatCompletion":
          // Fall back to the model configured on the provider, which was
          // previously ignored in favour of the client's own default.
          result = await client.chatCompletion(params.messages ?? [], params.model ?? model);
          break;
        case "edit":
          result = await client.edit(params.input ?? "", params.instruction ?? "");
          break;
        case "search":
          result = await client.search(params.query ?? "");
          break;
        default:
          throw new Error(`Unknown DeepSeek method: ${method}`);
      }

      setData(result);
      setError(null);

      return result;
    } catch (err: any) {
      setError(err?.message ?? "Unknown DeepSeek API error");
      setData(null);

      return undefined;
    } finally {
      setLoading(false);
    }
  };

  return { data, loading, error, callDeepSeek };
};
