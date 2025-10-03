const conversationLastResponseId = new Map<string, string>();

export const conversationRepository = {
  getLastResponseId(conversationId: string): string | undefined {
    return conversationLastResponseId.get(conversationId);
  },

  setLastResponseId(conversationId: string, responseId: string): void {
    conversationLastResponseId.set(conversationId, responseId);
  },
};
