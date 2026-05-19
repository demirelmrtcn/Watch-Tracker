import Link from "next/link";
import { Film, Tv } from "lucide-react";
import { getPosterUrl } from "@/lib/tmdb";
import { Badge } from "@/components/ui/badge";
import { RatingDisplay } from "@/components/rating-input";

interface MediaCardProps {
  media: {
    id: number;
    title: string;
    mediaType: string;
    posterPath: string | null;
    releaseDate: string | null;
    tmdbRating: number | null;
    genres: string | null;
  };
  userRating?: number | null;
  watchedDate?: string | null;
  showRating?: boolean;
}

export function MediaCard({ media, userRating, watchedDate, showRating = true }: MediaCardProps) {
  const poster = getPosterUrl(media.posterPath, "w342");
  const year = media.releaseDate?.slice(0, 4);
  const genres: string[] = media.genres ? JSON.parse(media.genres) : [];

  return (
    <Link
      href={`/detay/${media.id}`}
      className="group relative rounded-xl overflow-hidden bg-card border border-border/50 hover:border-primary/30 transition-all duration-300 hover:glow-indigo"
    >
      <div className="aspect-[2/3] relative overflow-hidden">
        {poster ? (
          <img
            src={poster}
            alt={media.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full bg-muted flex items-center justify-center">
            {media.mediaType === "movie" ? (
              <Film className="w-12 h-12 text-muted-foreground/30" />
            ) : (
              <Tv className="w-12 h-12 text-muted-foreground/30" />
            )}
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute top-2 right-2">
          <Badge variant="secondary" className="text-[10px] px-1.5 py-0.5 bg-black/60 backdrop-blur-sm border-0">
            {media.mediaType === "movie" ? "Film" : "Dizi"}
          </Badge>
        </div>

        {showRating && userRating && (
          <div className="absolute top-2 left-2">
            <div className="bg-black/60 backdrop-blur-sm rounded-md px-1.5 py-0.5">
              <RatingDisplay value={userRating} size="sm" />
            </div>
          </div>
        )}
      </div>

      <div className="p-3">
        <h3 className="text-sm font-medium truncate">{media.title}</h3>
        <div className="flex items-center gap-2 mt-1">
          {year && <span className="text-xs text-muted-foreground">{year}</span>}
          {genres.length > 0 && (
            <span className="text-xs text-muted-foreground truncate">{genres[0]}</span>
          )}
        </div>
        {watchedDate && (
          <p className="text-xs text-muted-foreground mt-1">
            {new Date(watchedDate).toLocaleDateString("tr-TR")}
          </p>
        )}
      </div>
    </Link>
  );
}
