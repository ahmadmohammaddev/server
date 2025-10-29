const conversationLastResponseId = new Map<string, string>();

export const conversationRepository = {
  getPreviousResponseId: (conversationId: string): string | undefined => {
    return conversationLastResponseId.get(conversationId);
  },

  setPreviousResponseId: (conversationId: string, responseId: string): void => {
    conversationLastResponseId.set(conversationId, responseId);
  }
};