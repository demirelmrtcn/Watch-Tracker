import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { getPosterUrl } from "@/lib/tmdb";
import { Layers, Plus } from "lucide-react";
import Link from "next/link";
import { CreateCollectionButton } from "@/components/create-collection";

export default async function CollectionsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");

  const collections = await prisma.collection.findMany({
    where: { userId: session.user.id },
    include: {
      items: {
        include: { media: true },
        take: 4,
        orderBy: { sortOrder: "asc" },
      },
      _count: { select: { items: true } },
    },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-heading">Seriler</h1>
          <p className="text-muted-foreground mt-1">{collections.length} koleksiyon</p>
        </div>
        <CreateCollectionButton />
      </div>

      {collections.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {collections.map((col) => (
            <Link key={col.id} href={`/seriler/${col.id}`}>
              <Card className="glass border-border/50 hover:border-primary/30 transition-all hover:glow-indigo cursor-pointer overflow-hidden h-full">
                <CardContent className="p-0">
                  {/* Kapak Görseli veya Poster kolajı */}
                  {col.posterPath ? (
                    <div className="aspect-[2/1] overflow-hidden bg-muted relative">
                      <img
                        src={getPosterUrl(col.posterPath, "w500")}
                        alt={col.name}
                        className="w-full h-full object-cover object-center"
                      />
                      {/* Gradient overlay for better text contrast if needed later, but right now text is below */}
                    </div>
                  ) : (
                    <div className="grid grid-cols-2 aspect-[2/1]">
                      {[0, 1, 2, 3].map((i) => {
                        const item = col.items[i];
                        return (
                          <div key={i} className="overflow-hidden bg-muted">
                            {item?.media.posterPath ? (
                              <img
                                src={getPosterUrl(item.media.posterPath, "w185")}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <div className="w-full h-full bg-muted/50" />
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                  <div className="p-4">
                    <h3 className="font-semibold">{col.name}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{col._count.items} içerik</p>
                    {col.description && (
                      <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{col.description}</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-20">
          <Layers className="w-16 h-16 text-muted-foreground/20 mx-auto" />
          <h2 className="text-xl font-semibold mt-4">Henüz seri oluşturmadınız</h2>
          <p className="text-muted-foreground mt-2">
            Marvel, Star Wars gibi film serilerini gruplamak için kullanın
          </p>
        </div>
      )}
    </div>
  );
}
