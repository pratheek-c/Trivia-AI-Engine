import { createStep, createWorkflow } from "@mastra/core/workflows";
import { triviAgent } from "../agents/trivia-host";
import { z } from 'zod';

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
    id: 'start-game',
    description: "First step before generating trivia",
    inputSchema: z.object({
        subject: z.string(),
        totalQuestion: z.number().min(1).max(50).default(5),
    }),
    outputSchema: TriviaState,
    execute: async ({ inputData, mastra }) => {
        const subject = inputData;
        const agent = mastra.getAgent('triviAgent');

        if (!agent) {
            throw new Error("Trivia agent not found");
        }

        const prompt = `Create trivia about ${subject.subject}`;

        const response = agent.stream([
            {
                role: 'user',
                content: prompt,
            }
        ])

        let triviaQuestion = '';

        for await (const chunck of (await response).textStream) {
            process.stdout.write(chunck);
            triviaQuestion += chunck;
        }
        return {
            TriviaState: triviaQuestion,
        }
    }
});

export const triviaWorkflow = createWorkflow({
    id: "trivia-workflow",
    inputSchema: z.object({
        subject: z.string(),
        totalQuestion: z.number().min(1).max(50).default(5),
    }),
    outputSchema: TriviaState,
})
    .then(startGame)
    .commit();