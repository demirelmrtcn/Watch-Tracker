import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getPosterUrl } from "@/lib/tmdb";
import { Film, Tv, List } from "lucide-react";
import { WatchlistActions } from "@/components/watchlist-actions";
import Link from "next/link";

const priorityConfig = {
  high: { label: "Yüksek", className: "bg-red-500/10 text-red-500 border-red-500/30" },
  medium: { label: "Orta", className: "bg-yellow-500/10 text-yellow-500 border-yellow-500/30" },
  low: { label: "Düşük", className: "bg-green-500/10 text-green-500 border-green-500/30" },
};

export default async function WatchlistPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");

  const items = await prisma.watchlist.findMany({
    where: { userId: session.user.id },
    include: { media: true },
    orderBy: [{ priority: "asc" }, { sortOrder: "asc" }],
  });

  const priorityOrder = ["high", "medium", "low"];
  const sorted = [...items].sort(
    (a, b) => priorityOrder.indexOf(a.priority) - priorityOrder.indexOf(b.priority)
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-heading">İzleme Listesi</h1>
        <p className="text-muted-foreground mt-1">
          {items.length} içerik · <kbd className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">⌘K</kbd> ile ekle
        </p>
      </div>

      {sorted.length > 0 ? (
        <div className="space-y-3">
          {sorted.map((item) => {
            const poster = getPosterUrl(item.media.posterPath, "w154");
            const year = item.media.releaseDate?.slice(0, 4);
            const genres: string[] = item.media.genres ? JSON.parse(item.media.genres) : [];
            const prio = priorityConfig[item.priority as keyof typeof priorityConfig] || priorityConfig.medium;

            return (
              <Card key={item.id} className="glass border-border/50 hover:border-primary/20 transition-all">
                <CardContent className="p-4 flex items-center gap-4">
                  <Link href={`/detay/${item.media.id}`} className="flex-shrink-0">
                    <div className="w-14 h-20 rounded-lg overflow-hidden bg-muted">
                      {poster ? (
                        <img src={poster} alt={item.media.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          {item.media.mediaType === "movie" ? (
                            <Film className="w-5 h-5 text-muted-foreground/30" />
                          ) : (
                            <Tv className="w-5 h-5 text-muted-foreground/30" />
                          )}
                        </div>
                      )}
                    </div>
                  </Link>

                  <Link href={`/detay/${item.media.id}`} className="flex-1 min-w-0">
                    <h3 className="font-medium truncate">{item.media.title}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant="outline" className="text-xs">
                        {item.media.mediaType === "movie" ? "Film" : "Dizi"}
                      </Badge>
                      {year && <span className="text-xs text-muted-foreground">{year}</span>}
                      {genres[0] && <span className="text-xs text-muted-foreground">{genres[0]}</span>}
                    </div>
                    {item.notes && (
                      <p className="text-xs text-muted-foreground mt-1 truncate">{item.notes}</p>
                    )}
                  </Link>

                  <Badge variant="outline" className={`text-xs flex-shrink-0 ${prio.className}`}>
                    {prio.label}
                  </Badge>

                  <WatchlistActions watchlistId={item.id} currentPriority={item.priority} />
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20">
          <List className="w-16 h-16 text-muted-foreground/20 mx-auto" />
          <h2 className="text-xl font-semibold mt-4">Liste boş</h2>
          <p className="text-muted-foreground mt-2">
            <kbd className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">⌘K</kbd> ile arama yapıp listeye ekleyin
          </p>
        </div>
      )}
    </div>
  );
}
