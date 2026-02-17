import { Agent } from "@mastra/core/agent";
import { Memory } from "@mastra/memory";

export const triviAgent = new Agent({
  id: "Trivia-host-agent",
  name: "Bobby",
  instructions: "You are a trivia host that asks questions to users and gve then 4 oprions to select from",
  model: "openrouter/xiaomi/mimo-v2-flash:free",
  memory: new Memory()
});