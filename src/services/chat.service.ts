import OpenAI from "openai";
import { conversationRepository } from "../repositories/conversation.repository";

// Define types for better type safety
export interface ChatRequest {
  prompt: string;
  conversationId: string;
}

export interface ChatResponse {
  message: string;
}

export interface ChatServiceError {
  message: string;
}

// Initialize OpenAI client
const apiKey = process.env.OPENAI_API_KEY;
if (!apiKey) {
  throw new Error("Missing OPENAI_API_KEY environment variable.");
}

const client = new OpenAI({
  apiKey,
});

/**
 * Chat Service - Handles all business logic for chat operations
 * - Interacts with OpenAI API
 * - Communicates with repository layer
 * - Handles errors and response formatting
 */
export const chatService = {
  /**
   * Process a chat request and return a response
   * @param request - Chat request containing prompt and conversationId
   * @returns Promise resolving to ChatResponse or ChatServiceError
   */
  async processChat(
    request: ChatRequest
  ): Promise<ChatResponse | ChatServiceError> {
    try {
      const { prompt, conversationId } = request;
      const activeConversationId = conversationId;

      // Get previous response ID for conversation context
      const previousResponseId =
        conversationRepository.getPreviousResponseId(activeConversationId);

      // Create chat completion using OpenAI API
      const response = await client.responses.create({
        model: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
        input: prompt,
        temperature: 0.2,
        max_output_tokens: 100,
        ...(previousResponseId
          ? { previous_response_id: previousResponseId }
          : {}),
      });

      // Extract the response content
      const messageContent = response.output_text;
      if (!messageContent) {
        throw new Error("No content in OpenAI response");
      }

      // Save the response ID for conversation continuity
      if (response.id) {
        conversationRepository.setPreviousResponseId(
          activeConversationId,
          response.id
        );
      }

      return {
        message: messageContent,
      };
    } catch (error) {
      // Format error for consistent response
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to retrieve response from OpenAI.";

      console.error("Chat service error:", error);
      return {
        message: errorMessage,
      };
    }
  },
};
