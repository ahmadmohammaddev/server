import express from "express";
import type { Request, Response } from "express";
import "dotenv/config";
import OpenAI from "openai";
import { randomUUID } from "node:crypto";

const app = express();
const port = process.env.PORT || 3000;
const apiKey = process.env.OPENAI_API_KEY;

const conversationLastResponseId = new Map<string, string>();

if (!apiKey) {
  throw new Error("Missing OPENAI_API_KEY environment variable.");
}

const client = new OpenAI({
  apiKey,
});

app.use(express.json());

app.get("/", (req: Request, res: Response) => {
  res.send("Hello World");
});

app.post("/api/chat", async (req: Request, res: Response) => {
  const { prompt, conversationId } = req.body ?? {};

  if (typeof prompt !== "string" || prompt.trim().length === 0) {
    return res
      .status(400)
      .json({ error: "A non-empty prompt string is required." });
  }

  try {
    const trimmedConversationId =
      typeof conversationId === "string" ? conversationId.trim() : "";

    const activeConversationId =
      trimmedConversationId.length > 0 ? trimmedConversationId : randomUUID();

    const previousResponseId =
      conversationLastResponseId.get(activeConversationId);

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
      input: prompt,
      temperature: 0.2,
      max_output_tokens: 100,
      ...(previousResponseId
        ? { previous_response_id: previousResponseId }
        : {}),
    });

    conversationLastResponseId.set(activeConversationId, response.id);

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
