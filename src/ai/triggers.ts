'use server';
/**
 * @fileOverview Gatilhos de Cloud Functions para o Firestore.
 *
 * - onPrayerCreated: Uma Cloud Function que escuta a criação de novos documentos
 *   de mensagens de chat e dispara o fluxo de geração de imagem se o status for 'PENDING'.
 */

import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { prayerToImageFlow } from './flows/image-flow';

export const onPrayerCreated = onDocumentCreated(
  'chats/{userId}/messages/{messageId}',
  async (event) => {
    const data = event.data?.data();
    // Se a mensagem foi do usuário (PENDING), aciona o flow.
    if (data?.imageGenerationStatus === 'PENDING') {
      const path = event.data.ref.path;
      await prayerToImageFlow.run({ path });
    }
    return null;
  }
);
