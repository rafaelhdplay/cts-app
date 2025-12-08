'use server';
/**
 * @fileOverview Flow for the AI Faith Assistant.
 *
 * - askFaithAssistant - A function that handles the chat with the AI assistant.
 * - FaithAssistantInput - The input type for the askFaithAssistant function.
 * - FaithAssistantOutput - The return type for the askFaithAssistant function.
 */

import {ai} from '@/ai/genkit';
import {googleAI} from '@genkit-ai/google-genai';
import {z, type MessageDataPart} from 'genkit';

const MessagePartSchema = z.object({
  text: z.string(),
});

const MessageSchema = z.object({
  role: z.enum(['user', 'assistant', 'system', 'tool']),
  content: z.array(MessagePartSchema),
});

const FaithAssistantInputSchema = z.object({
  messages: z.array(MessageSchema).describe('The history of the conversation.'),
});

export type FaithAssistantInput = z.infer<typeof FaithAssistantInputSchema>;

const FaithAssistantOutputSchema = z.object({
  response: z.string().describe("The AI assistant's response."),
});
export type FaithAssistantOutput = z.infer<typeof FaithAssistantOutputSchema>;

export async function askFaithAssistant(input: FaithAssistantInput): Promise<FaithAssistantOutput> {
  return faithAssistantFlow(input);
}

const faithAssistantFlow = ai.defineFlow(
  {
    name: 'faithAssistantFlow',
    inputSchema: FaithAssistantInputSchema,
    outputSchema: FaithAssistantOutputSchema,
  },
  async input => {
    const { messages } = input;

    const systemMessage = messages.find((m) => m.role === 'system');

    const lastUserMessage = messages.findLast((m) => m.role === 'user');
    const userPrompt = lastUserMessage?.content[0]?.text || '';
    
    const history = messages
     .filter((m) => m !== systemMessage && m !== lastUserMessage)
     .map((m) => ({
        role: m.role,
        content: m.content.map(c => ({ text: c.text })) as MessageDataPart[],
      }));

    const { output } = await ai.generate({
      model: googleAI.model('gemini-1.5-pro'),
      prompt: userPrompt,
      system: systemMessage?.content[0]?.text,
      history: history,
      output: {
        schema: FaithAssistantOutputSchema,
      }
    });

    return output!;
  }
);
