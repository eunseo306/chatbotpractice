export interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export const sendMessageToBot = async (messages: Message[]): Promise<Message> => {
  const response = await fetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    let errorMsg = 'Failed to communicate with chat API';
    try {
      const errorData = await response.json();
      if (errorData.error) errorMsg = errorData.error;
    } catch (e) {
      // Ignore JSON parse error if response is not JSON
    }
    throw new Error(errorMsg);
  }

  const data = await response.json();
  return data.reply;
};
