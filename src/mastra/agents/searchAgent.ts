import { Agent } from "@mastra/core/agent";
import { webSearch } from "../tools/searchTool";

export const searchAgent = new Agent({
  id: "search-agent",
  name: "Search Agent",
  instructions:
    "You are a search agent that can search the web for information.",
  model: "openrouter/nousresearch/hermes-3-llama-3.1-405b:free",
  tools: {
    webSearch,
  }
});