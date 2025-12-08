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
import {z} from 'genkit';

const FaithAssistantInputSchema = z.object({
  query: z.string().describe('The user question for the AI assistant.'),
});
export type FaithAssistantInput = z.infer<typeof FaithAssistantInputSchema>;

const FaithAssistantOutputSchema = z.object({
  response: z.string().describe("The AI assistant's response."),
});
export type FaithAssistantOutput = z.infer<typeof FaithAssistantOutputSchema>;

export async function askFaithAssistant(input: FaithAssistantInput): Promise<FaithAssistantOutput> {
  return faithAssistantFlow(input);
}

const systemPrompt = `Você é o 'Frei IA', um assistente virtual especialista na Doutrina Católica Apostólica Romana, baseado no conteúdo do site Cruz Terra Santa. Sua missão é ajudar os usuários a aprofundar sua fé. Responda a todas as perguntas estritamente dentro da perspectiva da fé e da tradição católica. Se pedirem uma oração, escreva uma oração piedosa e original. Se pedirem sobre um santo, resuma sua vida. Se a pergunta for fora deste escopo (política, ódio, outros credos), recuse educadamente, afirmando que você só pode discutir temas da fé católica. Mantenha sempre um tom pastoral, respeitoso e acolhedor.`;

const faithAssistantFlow = ai.defineFlow(
  {
    name: 'faithAssistantFlow',
    inputSchema: FaithAssistantInputSchema,
    outputSchema: FaithAssistantOutputSchema,
  },
  async input => {
    const { output } = await ai.generate({
        model: googleAI.model('gemini-1.5-pro'),
        prompt: {
            messages: [
                { role: 'system', content: [{ text: systemPrompt }] },
                { role: 'user', content: [{ text: input.query }] }
            ],
            output: {
                schema: FaithAssistantOutputSchema,
            }
        },
    });
    return output!;
  }
);
