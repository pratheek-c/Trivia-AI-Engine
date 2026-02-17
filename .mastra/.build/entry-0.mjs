import { Mastra } from '@mastra/core/mastra';
import { PinoLogger } from '@mastra/loggers';
import { Observability } from '@mastra/observability';
import { Agent } from '@mastra/core/agent';
import { Memory } from '@mastra/memory';
import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';

"use strict";
const triviAgent = new Agent({
  id: "Trivia-host-agent",
  name: "Bobby",
  instructions: "You are a trivia host that asks questions to users and gve then 4 oprions to select from",
  model: "openrouter/xiaomi/mimo-v2-flash:free",
  memory: new Memory()
});

"use strict";
const TriviaState = z.object({
  subject: z.string(),
  questions: z.array(
    z.object({
      id: z.string(),
      question: z.string(),
      options: z.array(z.string()).length(4),
      correctIndex: z.number().min(0).max(3)
    })
  ),
  correctIndex: z.number(),
  score: z.number(),
  correct: z.number(),
  wrong: z.number(),
  lastAnswer: z.string().optional(),
  gameOver: z.boolean().default(false)
});
const answerSchema = z.object({
  answer: z.enum(["A", "B", "C", "D"])
});
const startGame = createStep({
  id: "start-game",
  description: "First step before generating trivia",
  inputSchema: z.object({
    subject: z.string(),
    totalQuestion: z.number().min(1).max(50).default(5)
  }),
  outputSchema: TriviaState,
  execute: async ({ inputData, mastra }) => {
    const subject = inputData;
    const agent = mastra.getAgent("triviAgent");
    if (!agent) {
      throw new Error("Trivia agent not found");
    }
    const prompt = `Create trivia about ${subject.subject}`;
    const response = agent.stream([
      {
        role: "user",
        content: prompt
      }
    ]);
    let triviaQuestion = "";
    for await (const chunck of (await response).textStream) {
      process.stdout.write(chunck);
      triviaQuestion += chunck;
    }
    return {
      TriviaState: triviaQuestion
    };
  }
});
const triviaWorkflow = createWorkflow({
  id: "trivia-workflow",
  inputSchema: z.object({
    subject: z.string(),
    totalQuestion: z.number().min(1).max(50).default(5)
  }),
  outputSchema: TriviaState
}).then(startGame).commit();

"use strict";
const mastra = new Mastra({
  workflows: {
    triviaWorkflow
  },
  agents: {
    triviAgent
  },
  // storage: new LibSQLStore({
  //   id: "mastra-storage",
  //   // stores observability, scores, ... into memory storage, if it needs to persist, change to file:../mastra.db
  //   url: ":memory:",
  // }),
  logger: new PinoLogger({
    name: "Mastra",
    level: "info"
  }),
  observability: new Observability({
    // Enables DefaultExporter and CloudExporter for tracing
    default: {
      enabled: true
    }
  })
});

export { mastra };
