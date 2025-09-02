'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Skeleton } from '@/components/ui/skeleton';

export interface PlaylistItem {
  id: string;
  title: string;
  thumbnailUrl: string;
  videoId: string;
}

const API_KEY = 'AIzaSyCFv7eUGuj9WQVqpbClbFqTiWBesxylpck';
const PLAYLIST_ID = 'PL4cm_aFcOm34IgzA4zbF9N7r5I4HpSOh5';
const YOUTUBE_API_URL = 'https://www.googleapis.com/youtube/v3/playlistItems';

const VideoCard = ({ video }: { video: PlaylistItem }) => (
  <a
    href={`https://www.youtube.com/watch?v=${video.videoId}`}
    target="_blank"
    rel="noopener noreferrer"
    className="group block rounded-xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1 bg-card"
  >
    <div className="relative">
      <Image
        src={video.thumbnailUrl}
        alt={video.title}
        width={480}
        height={360}
        className="w-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
       <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
        <svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="opacity-80"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>
      </div>
    </div>
    <div className="p-4">
      <h3 className="font-semibold text-base leading-tight text-foreground line-clamp-2">
        {video.title}
      </h3>
    </div>
  </a>
);

const VideoGallerySkeleton = () => (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 p-4 sm:p-6">
      {Array.from({ length: 12 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-48 w-full rounded-lg" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-3/4" />
        </div>
      ))}
    </div>
  );

export function VideoGallery() {
  const [videos, setVideos] = useState<PlaylistItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchVideos = async () => {
      setIsLoading(true);
      setError(null);
      const url = `${YOUTUBE_API_URL}?part=snippet&playlistId=${PLAYLIST_ID}&maxResults=50&key=${API_KEY}`;

      try {
        const response = await fetch(url);
        if (!response.ok) {
          const errorBody = await response.json();
          const errorMessage = errorBody?.error?.message || `Status: ${response.status}`;
          throw new Error(`Erro ao buscar playlist do YouTube: ${errorMessage}`);
        }
        
        const data = await response.json();

        if (!data.items) {
          setVideos([]);
          return;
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
        
        setVideos(items);
      } catch (err: any) {
        console.error(err);
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVideos();
  }, []);

  if (isLoading) {
    return <VideoGallerySkeleton />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
         <h2 className="text-xl font-semibold mb-2">Erro ao Carregar Vídeos</h2>
         <p className="text-muted-foreground max-w-md">
            Não foi possível carregar os vídeos da playlist no momento. Verifique a sua conexão ou tente novamente mais tarde.
         </p>
         <p className="text-xs text-destructive mt-4">{error}</p>
      </div>
    );
  }

  if (videos.length === 0) {
      return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <h2 className="text-xl font-semibold mb-2">Nenhum Vídeo Encontrado</h2>
            <p className="text-muted-foreground max-w-md">
                A playlist não contém vídeos públicos ou está vazia no momento.
            </p>
        </div>
      );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 p-4 sm:p-6">
      {videos.map((video) => (
        <VideoCard key={video.id} video={video} />
      ))}
    </div>
  );
}
