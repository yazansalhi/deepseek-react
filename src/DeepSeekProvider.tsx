import * as React from "react";
import DeepSeek, { DEFAULT_BASE_URL, DEFAULT_MODEL } from "./DeepSeek";

const { createContext, useContext, useEffect, useMemo, useState } = React;

interface DeepSeekContextType {
  client: DeepSeek | null;
  setApiKey: (key: string) => void;
  model: string;
  setModel: (model: string) => void;
}

const DeepSeekContext = createContext<DeepSeekContextType | undefined>(undefined);

export const DeepSeekProvider: React.FC<{
  apiKey?: string;
  model?: string;
  baseURL?: string;
  children: React.ReactNode;
}> = ({ apiKey = "", model = DEFAULT_MODEL, baseURL = DEFAULT_BASE_URL, children }) => {
  const [currentApiKey, setApiKey] = useState<string>(apiKey);
  const [selectedModel, setModel] = useState<string>(model);

  // The props were previously read only on the first render, so a key or model
  // arriving later (a fetched key, a user selection) was ignored.
  useEffect(() => setApiKey(apiKey), [apiKey]);
  useEffect(() => setModel(model), [model]);

  const client = useMemo(
    () => (currentApiKey ? new DeepSeek(currentApiKey, baseURL) : null),
    [currentApiKey, baseURL]
  );

  const value = useMemo<DeepSeekContextType>(
    () => ({ client, setApiKey, model: selectedModel, setModel }),
    [client, selectedModel]
  );

  return <DeepSeekContext.Provider value={value}>{children}</DeepSeekContext.Provider>;
};

export const useDeepSeek = () => {
  const context = useContext(DeepSeekContext);

  if (!context) {
    throw new Error("useDeepSeek must be used within a DeepSeekProvider");
  }

  return context;
};
