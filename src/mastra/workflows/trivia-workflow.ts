import { createStep, createWorkflow } from '@mastra/core/workflows';
import { z } from 'zod';
import { triviAgent } from '@/mastra/agents/trivia-host';

// const inputSchema = z.object({
//   totalQuestions: z.number().min(1).max(50).default(5),
// });

const TriviaState = z.object({
    subject: z.string(),
    questions: z.array(
         z.object({
      id: z.string(),
      question: z.string(),
      options: z.array(z.string()).length(4),
      correctIndex: z.number().min(0).max(3),
    })
    ),
    correctIndex: z.number(),
    score: z.number(),
    correct: z.number(),
    wrong: z.number(),
    lastAnswer: z.string().optional(),
    gameOver: z.boolean().default(false)
})

const answerSchema = z.object({
    answer: z.enum(["A", "B", "C", "D"]),
})


const startGame = createStep({
    id: "init-game",
    // description: "Take subject from player and start the game",
    inputSchema: z.object({
        subject: z.string(),
        totalQuestions: z.number().min(1).max(50).default(50),
    }),
    outputSchema: TriviaState
});

export const triviaWorkflow = createWorkflow({
    id: "trivia-workflow",
    inputSchema: z.object({
        triviaTopic: z.string().describe('Ask tailored question according to the topic input by user'),
    }),
    outputSchema: z.object({
        askTriviaQuestion: z.object({
            question: z.string(),
        }),
    })
}).commit();


