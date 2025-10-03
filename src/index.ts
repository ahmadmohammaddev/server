import express from "express";
import type { Request, Response } from "express";
import "dotenv/config";
import { z } from "zod";
import { chatService } from "./services/chat.service";

const app = express();
const port = process.env.PORT || 3000;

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
    const chatResponse = await chatService.createChatResponse({
      prompt,
      conversationId,
    });

    return res.json({
      message: chatResponse.message,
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
