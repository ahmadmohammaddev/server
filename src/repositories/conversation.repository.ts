const conversationLastResponseId = new Map<string, string>();

export function getLastResponseId(conversationId: string): string | undefined {
  return conversationLastResponseId.get(conversationId);
}

export function setLastResponseId(
  conversationId: string,
  responseId: string,
): void {
  conversationLastResponseId.set(conversationId, responseId);
}
