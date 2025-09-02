'use server';

import 'server-only';
import { firebaseConfig } from '@/lib/firebase'; // Importando a configuração do Firebase

export interface PlaylistItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoId: string;
}

const API_KEY = firebaseConfig.apiKey; // Usando a chave de API do Firebase
const PLAYLIST_ID = 'PL4cm_aFcOm34IgzA4zbF9N7r5I4HpSOh5';
const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3/playlistItems';

export async function getPlaylistVideos(): Promise<PlaylistItem[]> {
  if (!API_KEY) {
    console.error('Chave de API do Firebase não encontrada.');
    return [];
  }

  const url = `${YOUTUBE_API_URL}?part=snippet&playlistId=${PLAYLIST_ID}&maxResults=50&key=${API_KEY}`;

  try {
    const response = await fetch(url, {
      next: { revalidate: 3600 }, 
    });

    if (!response.ok) {
      const errorBody = await response.json();
      console.error('Erro ao buscar playlist do YouTube. Status:', response.status);
      console.error('Resposta da API:', JSON.stringify(errorBody, null, 2));
      return [];
    }

    const data = await response.json();

    if (!data.items) {
      return [];
    }

    const items: PlaylistItem[] = data.items
      .filter((item: any) => 
        item.snippet?.title &&
        item.snippet?.title !== 'Private video' && 
        item.snippet?.title !== 'Deleted video' &&
        item.snippet?.resourceId?.videoId
      )
      .map((item: any) => ({
        id: item.id,
        title: item.snippet.title,
        thumbnailUrl: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url || item.snippet.thumbnails.default?.url,
        videoId: item.snippet.resourceId.videoId,
      }));
    
    return items;

  } catch (error) {
    console.error('Erro na execução da função getPlaylistVideos:', error);
    return [];
  }
}
