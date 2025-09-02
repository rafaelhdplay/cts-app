'use server';

import 'server-only';

export interface PlaylistItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoId: string;
}

// TEMPORARY DIAGNOSTIC STEP: Hardcoding the API Key
const API_KEY = 'AIzaSyCFv7eUGuj9WQVqpbClbFqTiWBesxylpck';
const PLAYLIST_ID = 'PL4cm_aFcOm34IgzA4zbF9N7r5I4HpSOh5';
const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3/playlistItems';

export async function getPlaylistVideos(): Promise<PlaylistItem[]> {
  console.log('Using YouTube API Key:', API_KEY ? `"${API_KEY.substring(0, 4)}...${API_KEY.substring(API_KEY.length - 4)}"`: "Not Found");

  if (!API_KEY) {
    console.error('Chave de API do YouTube não configurada.');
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
