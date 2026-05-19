import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { getPosterUrl, getBackdropUrl } from "@/lib/tmdb";
import { Film, Tv, Calendar, Clock, Star, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { RatingDisplay } from "@/components/rating-input";
import { AddWatchLogButton } from "@/components/add-watch-log";
import { SeasonTracker } from "@/components/season-tracker";
import { deleteWatchLog } from "@/actions/media";

export default async function MediaDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");

  const mediaId = parseInt(id);
  if (isNaN(mediaId)) notFound();

  const media = await prisma.media.findUnique({ where: { id: mediaId } });
  if (!media) notFound();

  const [watchLogs, seasonProgress, collections] = await Promise.all([
    prisma.watchLog.findMany({
      where: { userId: session.user.id, mediaId },
      orderBy: { watchedDate: "desc" },
    }),
    prisma.seasonProgress.findMany({
      where: { userId: session.user.id, mediaId },
      orderBy: { seasonNumber: "asc" },
    }),
    prisma.collectionItem.findMany({
      where: { mediaId },
      include: { collection: true },
    }),
  ]);

  const poster = getPosterUrl(media.posterPath, "w500");
  const backdrop = getBackdropUrl(media.backdropPath, "w1280");
  const genres: string[] = media.genres ? JSON.parse(media.genres) : [];
  const avgRating = watchLogs.length > 0
    ? watchLogs.reduce((sum, l) => sum + (l.userRating || 0), 0) / watchLogs.filter((l) => l.userRating).length
    : null;

  return (
    <div className="space-y-8 -mt-8 -mx-8">
      {/* Hero */}
      <div className="relative h-80 overflow-hidden">
        {backdrop ? (
          <img src={backdrop} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-primary/20 to-amber/10" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
      </div>

      <div className="px-8 -mt-40 relative z-10">
        <div className="flex gap-8">
          {/* Poster */}
          <div className="w-48 flex-shrink-0">
            <div className="rounded-xl overflow-hidden shadow-2xl glow-indigo">
              {poster ? (
                <img src={poster} alt={media.title} className="w-full aspect-[2/3] object-cover" />
              ) : (
                <div className="w-full aspect-[2/3] bg-muted flex items-center justify-center">
                  {media.mediaType === "movie" ? (
                    <Film className="w-16 h-16 text-muted-foreground/30" />
                  ) : (
                    <Tv className="w-16 h-16 text-muted-foreground/30" />
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Info */}
          <div className="flex-1 pt-20">
            <div className="flex items-start justify-between">
              <div>
                <Badge variant="outline" className="mb-2">
                  {media.mediaType === "movie" ? "Film" : "Dizi"}
                </Badge>
                <h1 className="text-4xl font-bold font-heading">{media.title}</h1>
                {media.originalTitle && media.originalTitle !== media.title && (
                  <p className="text-muted-foreground mt-1">{media.originalTitle}</p>
                )}
              </div>
              <AddWatchLogButton 
                mediaId={media.id} 
                mediaType={media.mediaType} 
                existingLog={watchLogs.length > 0 ? watchLogs[0] : null}
              />
            </div>

            <div className="flex items-center gap-4 mt-4 text-sm text-muted-foreground">
              {media.releaseDate && (
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {media.releaseDate.slice(0, 4)}
                </span>
              )}
              {media.runtime && (
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  {media.runtime} dk
                </span>
              )}
              {media.tmdbRating && (
                <span className="flex items-center gap-1.5 text-amber">
                  <Star className="w-4 h-4" />
                  {media.tmdbRating.toFixed(1)} TMDB
                </span>
              )}
              {avgRating && (
                <span className="flex items-center gap-1.5">
                  Puanınız: <RatingDisplay value={Math.round(avgRating)} size="md" />
                </span>
              )}
            </div>

            <div className="flex gap-2 mt-3">
              {genres.map((g) => (
                <Badge key={g} variant="secondary" className="text-xs">
                  {g}
                </Badge>
              ))}
            </div>

            {media.overview && (
              <p className="text-sm text-muted-foreground mt-4 max-w-2xl leading-relaxed">
                {media.overview}
              </p>
            )}

            {collections.length > 0 && (
              <div className="flex gap-2 mt-4">
                {collections.map((ci) => (
                  <Badge key={ci.id} variant="outline" className="text-xs text-primary border-primary/30">
                    {ci.collection.name}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="px-8 space-y-8">
        {/* Season Tracker */}
        {media.mediaType === "tv" && (
          <section>
            <h2 className="text-xl font-semibold font-heading mb-4">Sezon Takibi</h2>
            <SeasonTracker
              mediaId={media.id}
              tmdbId={media.tmdbId}
              existingProgress={seasonProgress}
            />
          </section>
        )}

        <Separator />

        {/* Watch History */}
        <section>
          <h2 className="text-xl font-semibold font-heading mb-4">
            İzleme Geçmişi ({watchLogs.length})
          </h2>
          {watchLogs.length > 0 ? (
            <div className="space-y-3">
              {watchLogs.map((log) => (
                <Card key={log.id} className="glass border-border/50">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="text-center">
                        <p className="text-2xl font-bold font-heading">
                          {new Date(log.watchedDate).getDate()}
                        </p>
                        <p className="text-xs text-muted-foreground uppercase">
                          {new Date(log.watchedDate).toLocaleDateString("tr-TR", {
                            month: "short",
                            year: "numeric",
                          })}
                        </p>
                      </div>
                      <Separator orientation="vertical" className="h-10" />
                      <div>
                        {log.seasonNumber && (
                          <p className="text-sm font-medium">
                            S{String(log.seasonNumber).padStart(2, "0")}
                            {log.episodeNumber && `E${String(log.episodeNumber).padStart(2, "0")}`}
                          </p>
                        )}
                        {log.userRating && <RatingDisplay value={log.userRating} size="sm" />}
                        {log.notes && (
                          <p className="text-xs text-muted-foreground mt-1">{log.notes}</p>
                        )}
                      </div>
                    </div>
                    <form
                      action={async () => {
                        "use server";
                        await deleteWatchLog(log.id);
                      }}
                    >
                      <button
                        type="submit"
                        className="p-2 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </form>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">Henüz izleme kaydı yok.</p>
          )}
        </section>
      </div>
    </div>
  );
}
