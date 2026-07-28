import axios from "axios";
import DeepSeek, { DEFAULT_MODEL } from "../src/DeepSeek";

jest.mock("axios");

const mockedPost = axios.post as jest.MockedFunction<typeof axios.post>;

const response = {
  data: {
    id: "chat-1",
    object: "chat.completion",
    created: 1,
    model: DEFAULT_MODEL,
    choices: [{ index: 0, message: { role: "assistant", content: "hi" }, finish_reason: "stop" }],
  },
};

beforeEach(() => {
  mockedPost.mockReset();
  mockedPost.mockResolvedValue(response as any);
});

describe("constructor", () => {
  it("requires an API key", () => {
    expect(() => new DeepSeek("")).toThrow("A DeepSeek API key is required.");
  });

  it("strips trailing slashes from the base URL", async () => {
    await new DeepSeek("key", "https://example.com/").chatCompletion([]);

    expect(mockedPost).toHaveBeenCalledWith(
      "https://example.com/chat/completions",
      expect.anything(),
      expect.anything()
    );
  });
});

describe("chatCompletion", () => {
  it("posts to the chat completions endpoint with the default model", async () => {
    const messages = [{ role: "user" as const, content: "hello" }];

    const result = await new DeepSeek("key").chatCompletion(messages);

    expect(mockedPost).toHaveBeenCalledWith(
      "https://api.deepseek.com/chat/completions",
      { messages, model: DEFAULT_MODEL },
      { headers: { Authorization: "Bearer key", "Content-Type": "application/json" } }
    );
    expect(result).toEqual(response.data);
  });

  it("uses the model it is given", async () => {
    await new DeepSeek("key").chatCompletion([], "deepseek-reasoner");

    expect(mockedPost).toHaveBeenCalledWith(
      expect.any(String),
      { messages: [], model: "deepseek-reasoner" },
      expect.anything()
    );
  });
});

describe("error handling", () => {
  it("unwraps the message from a structured API error", async () => {
    mockedPost.mockRejectedValue({
      response: { data: { error: { message: "Insufficient balance", type: "invalid_request_error" } } },
    });

    await expect(new DeepSeek("key").chatCompletion([])).rejects.toThrow("Insufficient balance");
  });

  it("supports an error returned as a plain string", async () => {
    mockedPost.mockRejectedValue({ response: { data: { error: "Bad gateway" } } });

    await expect(new DeepSeek("key").chatCompletion([])).rejects.toThrow("Bad gateway");
  });

  it("falls back to the transport error message", async () => {
    mockedPost.mockRejectedValue(new Error("Network Error"));

    await expect(new DeepSeek("key").chatCompletion([])).rejects.toThrow("Network Error");
  });

  it("never surfaces [object Object]", async () => {
    mockedPost.mockRejectedValue({ response: { data: { error: { message: "nope" } } } });

    await expect(new DeepSeek("key").chatCompletion([])).rejects.not.toThrow("[object Object]");
  });
});
