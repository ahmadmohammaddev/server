import express from "express";
import type { Request, Response } from "express";
import "dotenv/config";
import { z } from "zod";
import { chatService } from "./services/chat.service";

const app = express();
const port = process.env.PORT || 3000;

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
  const parse = chatBodySchema.safeParse(req.body);
  if (!parse.success) {
    const errorDetails = parse.error.format();
    return res.status(400).json({
      errorDetails,
    });
  }

  const { prompt, conversationId } = parse.data;

  try {
    // Delegate business logic to the service layer
    const result = await chatService.processChat({ prompt, conversationId });

    // Check if the result is an error response
    if ('message' in result && result.message.includes('Error')) {
      return res.status(502).json({ error: result.message });
    }

    return res.json(result);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Failed to process chat request.";

    console.error("/api/chat error", error);
    return res.status(500).json({ error: message });
  }
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
