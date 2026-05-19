import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect, notFound } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getPosterUrl } from "@/lib/tmdb";
import { Film, Tv, Trash2 } from "lucide-react";
import { removeFromCollection } from "@/actions/collections";
import { AddToCollectionSearch } from "@/components/add-to-collection";
import { CollectionHeader } from "@/components/collection-header";
import Link from "next/link";

export default async function CollectionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");

  const collectionId = parseInt(id);
  if (isNaN(collectionId)) notFound();

  const collection = await prisma.collection.findFirst({
    where: { id: collectionId, userId: session.user.id },
    include: {
      items: {
        include: { media: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  if (!collection) notFound();

  return (
    <div className="space-y-8">
      <CollectionHeader collection={collection} />

      <AddToCollectionSearch collectionId={collection.id} />

      {collection.items.length > 0 ? (
        <div className="space-y-3">
          {collection.items.map((item, index) => {
            const poster = getPosterUrl(item.media.posterPath, "w154");
            const year = item.media.releaseDate?.slice(0, 4);

            return (
              <Card key={item.id} className="glass border-border/50">
                <CardContent className="p-4 flex items-center gap-4">
                  <span className="text-lg font-bold text-muted-foreground/30 w-8 text-center tabular-nums">
                    {index + 1}
                  </span>
                  <Link href={`/detay/${item.media.id}`} className="flex-shrink-0">
                    <div className="w-12 h-18 rounded-lg overflow-hidden bg-muted">
                      {poster ? (
                        <img src={poster} alt={item.media.title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          {item.media.mediaType === "movie" ? (
                            <Film className="w-4 h-4 text-muted-foreground/30" />
                          ) : (
                            <Tv className="w-4 h-4 text-muted-foreground/30" />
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
                    </div>
                  </Link>
                  <form
                    action={async () => {
                      "use server";
                      await removeFromCollection(collectionId, item.id);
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
            );
          })}
        </div>
      ) : (
        <p className="text-muted-foreground text-sm">Bu seride henüz içerik yok. Yukarıdan ekleyin.</p>
      )}
    </div>
  );
}
