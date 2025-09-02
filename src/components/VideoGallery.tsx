import { getPlaylistVideos, type PlaylistItem } from '@/lib/youtube';
import Image from 'next/image';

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

export async function VideoGallery() {
  const videos = await getPlaylistVideos();

  if (!videos || videos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
         <h2 className="text-xl font-semibold mb-2">Erro ao Carregar Vídeos</h2>
         <p className="text-muted-foreground max-w-md">
            Não foi possível carregar os vídeos da playlist no momento. Isso pode ser um problema temporário com a API do YouTube ou a chave de API pode estar configurada incorretamente.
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
