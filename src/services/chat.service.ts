import OpenAI from "openai";
import { conversationRepository } from "../repositories/conversation.repository";

const DEFAULT_MODEL = "gpt-4o-mini";
const DEFAULT_TEMPERATURE = 0.2;
const DEFAULT_MAX_OUTPUT_TOKENS = 100;

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error("Missing OPENAI_API_KEY environment variable.");
}

const client = new OpenAI({
  apiKey,
});

type CreateChatResponseParams = {
  prompt: string;
  conversationId: string;
};

export type ChatResponse = {
  id: string;
  message: string;
};

export const chatService = {
  async createChatResponse({
    prompt,
    conversationId,
  }: CreateChatResponseParams): Promise<ChatResponse> {
    const previousResponseId =
      conversationRepository.getLastResponseId(conversationId);

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL ?? DEFAULT_MODEL,
      input: prompt,
      temperature: DEFAULT_TEMPERATURE,
      max_output_tokens: DEFAULT_MAX_OUTPUT_TOKENS,
      ...(previousResponseId
        ? { previous_response_id: previousResponseId }
        : {}),
    });

    conversationRepository.setLastResponseId(conversationId, response.id);

    return {
      id: response.id,
      message: response.output_text,
    };
  },
};
