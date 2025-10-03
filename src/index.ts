import express from "express";
import type { Request, Response } from "express";
import "dotenv/config";
import OpenAI from "openai";
import { z } from "zod";
import { conversationRepository } from "./repositories/conversation.repository";

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error("Missing OPENAI_API_KEY environment variable.");
}

const client = new OpenAI({
  apiKey,
});

app.use(express.json());

const chatRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, "Prompt is required.")
    .max(1000, "Prompt must be at most 1000 characters long."),
  conversationId: z.string().uuid(),
});

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World");
});

app.post("/api/chat", async (req: Request, res: Response) => {
  const parseResult = chatRequestSchema.safeParse(req.body);

  if (!parseResult.success) {
    const errorDetails = parseResult.error.format();
    return res.status(400).json({
      errorDetails,
    });
  }

  const { prompt, conversationId } = parseResult.data;

  try {
    const activeConversationId = conversationId;
    const previousResponseId =
      conversationRepository.getLastResponseId(activeConversationId);

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      input: prompt,
      temperature: 0.2,
      max_output_tokens: 100,
      ...(previousResponseId
        ? { previous_response_id: previousResponseId }
        : {}),
    });

    conversationRepository.setLastResponseId(activeConversationId, response.id);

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


