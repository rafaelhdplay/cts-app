'use server';

import 'server-only';

export interface PlaylistItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoId: string;
}

const API_KEY = process.env.YOUTUBE_API_KEY;
const PLAYLIST_ID = 'PL4cm_aFcOm34IgzA4zbF9N7r5I4HpSOh5';
const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3/playlistItems';

export async function getPlaylistVideos(): Promise<PlaylistItem[]> {
  if (!API_KEY) {
    console.error('Chave de API do YouTube não configurada no ambiente.');
    // Isso aparecerá no console do servidor se a chave não for encontrada.
    return [];
  }

  const url = `${YOUTUBE_API_URL}?part=snippet&playlistId=${PLAYLIST_ID}&maxResults=50&key=${API_KEY}`;

  try {
    const response = await fetch(url, {
      next: { revalidate: 3600 }, // Cache por 1 hora
    });

    if (!response.ok) {
      // Tenta ler o corpo da resposta como texto para ver a mensagem de erro bruta.
      const errorText = await response.text();
      console.error('Erro ao buscar playlist do YouTube. Status:', response.status);
      console.error('Resposta da API:', errorText);
      // Retorna array vazio para não quebrar a UI.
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
    return []; // Retorna um array vazio em caso de erro para não quebrar a UI
  }
}
