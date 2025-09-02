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
    throw new Error('Chave de API do YouTube não configurada.');
  }

  const url = `${YOUTUBE_API_URL}?part=snippet&playlistId=${PLAYLIST_ID}&maxResults=50&key=${API_KEY}`;

  try {
    const response = await fetch(url, {
      next: { revalidate: 3600 }, // Cache por 1 hora
    });

    if (!response.ok) {
      console.error('Erro ao buscar playlist do YouTube:', await response.text());
      throw new Error('Falha ao buscar dados do YouTube.');
    }

    const data = await response.json();

    const items: PlaylistItem[] = data.items.map((item: any) => ({
      id: item.id,
      title: item.snippet.title,
      thumbnailUrl: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.default?.url,
      videoId: item.snippet.resourceId.videoId,
    }));
    
    // Filtra vídeos cujo título ou descrição sejam "Private video" ou "Deleted video"
    return items.filter(item => 
        item.title !== 'Private video' && 
        item.title !== 'Deleted video'
    );

  } catch (error) {
    console.error('Erro na função getPlaylistVideos:', error);
    return []; // Retorna um array vazio em caso de erro para não quebrar a UI
  }
}
