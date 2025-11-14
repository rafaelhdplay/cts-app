'use server';
/**
 * @fileOverview Fluxo de IA para converter texto de oração em uma imagem simbólica.
 *
 * - prayerToImageFlow: Um fluxo que lê uma oração do Firestore,
 *   traduz em palavras-chave seguras e gera uma imagem que é salva
 *   no Cloud Storage, atualizando o documento original do Firestore com o resultado.
 */

import { ai } from '@/ai/genkit';
import { admin } from '@genkit-ai/firebase/admin';
import * as z from 'zod';
import { run } from 'genkit';
import { getFirestore } from 'firebase-admin/firestore';

// Este é o "System Prompt Mestre" (A TRADUÇÃO ÉTICA)
const prayerToImageSystemPrompt = `Você é um assistente espiritual e simbologista.
Sua tarefa é ler a oração de um usuário e extrair dela 3-5 palavras-chave simbólicas, 
abstratas, reverentes e POSITIVAS para inspirar uma imagem de reflexão. 
Foque exclusivamente em temas universais como: Luz, Esperança, Paz, Força, 
Natureza (ex: árvore, montanha, água), Símbolos Sagrados (ex: pomba, cruz, mãos em prece). 
NUNCA use palavras negativas (doença, dor, medo, morte), nomes de pessoas ou locais literais (hospital). 
Responda APENAS com as palavras-chave, separadas por vírgula.`;

// Definição do Flow
export const prayerToImageFlow = ai.defineFlow(
  {
    name: 'prayerToImageFlow',
    inputSchema: z.object({ path: z.string() }),
    outputSchema: z.object({ success: z.boolean() }),
  },
  async (input) => {
    const firestore = getFirestore(admin.app());
    const docRef = firestore.doc(input.path);

    try {
      // 1. LER A ORAÇÃO DO FIRESTORE
      const doc = await docRef.get();
      if (!doc.exists) throw new Error('Documento não encontrado.');
      const prayerText = doc.data()?.content;
      if (!prayerText) throw new Error('Texto da oração está vazio.');

      // 2. PASSO A (TRADUÇÃO): Chamar o Gemini
      const llmResponse = await run('translate-prayer', async () =>
        ai.generate({
          model: 'googleai/gemini-1.5-flash-latest', // Modelo de TEXTO
          system: prayerToImageSystemPrompt,
          prompt: prayerText,
        })
      );
      const safeKeywords = llmResponse.text;

      // 3. CONSTRUIR O PROMPT FINAL DA IMAGEM
      const finalImagePrompt = `Uma imagem digital abstrata e bela, estilo vitral, 
      simbolizando: ${safeKeywords}.`;

      // 4. PASSO B (GERAÇÃO): Chamar o Imagen (Nano Banana)
      const imageResponse = await run('generate-image', async () =>
        ai.generate({
          model: 'googleai/imagen-2', // Modelo de IMAGEM
          prompt: finalImagePrompt,
          config: {
            negativePrompt: "realismo, pessoas, doença, tristeza, texto, feio, assustador, palavras",
            aspectRatio: "1:1",
          },
        })
      );
      const imageData = imageResponse.media.bytes;

      // 5. PASSO C (ARMAZENAMENTO): Salvar no Google Cloud Storage
      const bucket = admin.storage().bucket();
      const fileName = `prayer_images/${doc.id}_${Date.now()}.png`;
      const file = bucket.file(fileName);
      await file.save(imageData, { metadata: { contentType: 'image/png' } });

      // 6. ATUALIZAR O FIRESTORE com sucesso
      await docRef.update({
        imageGenerationStatus: 'SUCCESS',
        generatedImageUrl: file.publicUrl(),
        generatedImagePrompt: finalImagePrompt,
      });

      return { success: true };

    } catch (error) {
      // 7. MANIPULAÇÃO DE ERRO
      await docRef.update({
        imageGenerationStatus: 'ERROR',
        errorDetails: error.message || 'Erro desconhecido na geração.',
      });
      return { success: false };
    }
  }
);
