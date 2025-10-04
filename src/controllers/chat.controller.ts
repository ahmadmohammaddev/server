import type { Request, Response } from "express";
import { z } from "zod";
import { chatService } from "../services/chat.service";

const chatRequestSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, "Prompt is required.")
    .max(1000, "Prompt must be at most 1000 characters long."),
  conversationId: z.string().uuid(),
});

export const chatController = {
  async createChatHandler(req: Request, res: Response) {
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
  },
};
