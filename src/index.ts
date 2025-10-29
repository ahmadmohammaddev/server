import express from "express";
import type { Request, Response } from "express";
import "dotenv/config";
import OpenAI from "openai";
import { z } from "zod";
import { conversationRepository } from "./repositories/conversation.repository";

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;

// Conversation repository is imported from conversation.repository.ts

if (!apiKey) {
  throw new Error("Missing OPENAI_API_KEY environment variable.");
}

const client = new OpenAI({
  apiKey,
});

app.use(express.json());

const chatBodySchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, "prompt is required")
    .max(1000, "prompt must be ≤ 1000 chars"),
  conversationId: z.string().trim().uuid(),
});

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World");
});

app.post("/api/chat", async (req: Request, res: Response) => {
  // const parseResult = chatRequestSchema.safeParse(req.body);

  // if (!parseResult.success) {
  // const errorDetails = parseResult.error.format();
  // return res.status(400).json({
  //   errorDetails,
  // });
  // }
  const parse = chatBodySchema.safeParse(req.body);
  if (!parse.success) {
    const errorDetails = parse.error.format();
    return res.status(400).json({
      errorDetails,
    });
  }

  const { prompt, conversationId } = parse.data;

  try {
    const activeConversationId = conversationId;

    const previousResponseId =
      conversationRepository.getPreviousResponseId(activeConversationId);

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      input: prompt,
      temperature: 0.2,
      max_output_tokens: 100,
      ...(previousResponseId
        ? { previous_response_id: previousResponseId }
        : {}),
    });

    conversationRepository.setPreviousResponseId(activeConversationId, response.id);

    return res.json({
      message: response.output_text,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to retrieve response from OpenAI.";

    console.error("/api/chat error", error);
    return res.status(502).json({ error: message });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
