import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Film, Tv, Clock, Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MediaCard } from "@/components/media-card";
import { getPosterUrl } from "@/lib/tmdb";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");

  const userId = session.user.id;

  const [totalMovies, totalShows, recentLogs, continueWatching, collections, avgRating, totalHours] =
    await Promise.all([
      prisma.watchLog.count({
        where: {
          userId,
          media: { mediaType: "movie" },
          seasonNumber: null,
        },
      }),
      prisma.watchLog.findMany({
        where: { userId, media: { mediaType: "tv" } },
        select: { mediaId: true },
        distinct: ["mediaId"],
      }),
      prisma.watchLog.findMany({
        where: { userId },
        include: { media: true },
        orderBy: { watchedDate: "desc" },
        take: 12,
      }),
      prisma.seasonProgress.findMany({
        where: { userId, status: "watching" },
        include: { media: true },
        orderBy: { updatedAt: "desc" },
        take: 6,
      }),
      prisma.collection.findMany({
        where: { userId },
        include: {
          items: {
            include: { media: true },
            take: 4,
            orderBy: { sortOrder: "asc" },
          },
          _count: { select: { items: true } },
        },
        orderBy: { sortOrder: "asc" },
        take: 4,
      }),
      prisma.watchLog.aggregate({
        where: { userId, userRating: { not: null } },
        _avg: { userRating: true },
      }),
      prisma.watchLog.findMany({
        where: { userId },
        include: { media: { select: { runtime: true } } },
      }),
    ]);

  const totalMinutes = totalHours.reduce((acc, log) => acc + (log.media.runtime || 0), 0);
  const hours = Math.round(totalMinutes / 60);

  const stats = [
    { label: "Film", value: totalMovies, icon: Film, color: "text-primary" },
    { label: "Dizi", value: totalShows.length, icon: Tv, color: "text-amber" },
    { label: "Saat", value: hours, icon: Clock, color: "text-emerald-500" },
    {
      label: "Ort. Puan",
      value: avgRating._avg.userRating ? avgRating._avg.userRating.toFixed(1) : "—",
      icon: Star,
      color: "text-yellow-500",
    },
  ];

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-3xl font-bold font-heading">Panel</h1>
        <p className="text-muted-foreground mt-1">Hoş geldin, {session.user.name}.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="glass border-border/50">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.label}</p>
                  <p className="text-3xl font-bold font-heading mt-1">{stat.value}</p>
                </div>
                <stat.icon className={`w-8 h-8 ${stat.color} opacity-50`} />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Continue Watching */}
      {continueWatching.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold font-heading mb-4">Devam Ediliyor</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {continueWatching.map((sp) => (
              <Link key={sp.id} href={`/detay/${sp.mediaId}`}>
                <Card className="glass border-border/50 hover:border-primary/30 transition-all hover:glow-indigo cursor-pointer">
                  <CardContent className="p-4 flex gap-4">
                    <div className="w-16 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                      {sp.media.posterPath ? (
                        <img
                          src={getPosterUrl(sp.media.posterPath, "w154")}
                          alt={sp.media.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Tv className="w-6 h-6 text-muted-foreground/30" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-medium truncate">{sp.media.title}</h3>
                      <p className="text-xs text-muted-foreground mt-1">
                        Sezon {sp.seasonNumber} · {sp.watchedEpisodes}/{sp.totalEpisodes} bölüm
                      </p>
                      <Progress
                        value={(sp.watchedEpisodes / sp.totalEpisodes) * 100}
                        className="mt-3 h-1.5"
                      />
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recently Watched */}
      {recentLogs.length > 0 && (
        <section>
          <h2 className="text-xl font-semibold font-heading mb-4">Son İzlenenler</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {recentLogs.map((log) => (
              <MediaCard
                key={log.id}
                media={log.media}
                userRating={log.userRating}
                watchedDate={log.watchedDate.toISOString()}
              />
            ))}
          </div>
        </section>
      )}

      {/* Collections */}
      {collections.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold font-heading">Seriler</h2>
            <Link href="/seriler" className="text-sm text-primary hover:underline">
              Tümünü Gör
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {collections.map((col) => (
              <Link key={col.id} href={`/seriler/${col.id}`}>
                <Card className="glass border-border/50 hover:border-primary/30 transition-all hover:glow-indigo cursor-pointer overflow-hidden">
                  <CardContent className="p-0">
                    <div className="flex">
                      <div className="grid grid-cols-2 w-28 h-28 flex-shrink-0">
                        {col.items.slice(0, 4).map((item, i) => (
                          <div key={i} className="overflow-hidden bg-muted">
                            {item.media.posterPath ? (
                              <img
                                src={getPosterUrl(item.media.posterPath, "w92")}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-muted" />
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="p-4 flex-1">
                        <h3 className="font-medium">{col.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {col._count.items} içerik
                        </p>
                        {col.description && (
                          <p className="text-xs text-muted-foreground mt-2 line-clamp-2">
                            {col.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Empty State */}
      {recentLogs.length === 0 && (
        <div className="text-center py-20">
          <Film className="w-16 h-16 text-muted-foreground/20 mx-auto" />
          <h2 className="text-xl font-semibold mt-4">Henüz bir şey eklemediniz</h2>
          <p className="text-muted-foreground mt-2">
            <kbd className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">⌘K</kbd> ile arama yaparak başlayın
          </p>
        </div>
      )}
    </div>
  );
}
