"use client";

import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Film, Tv, Search, Plus, Loader2 } from "lucide-react";
import { getPosterUrl } from "@/lib/tmdb";
import { addMediaFromTMDB } from "@/actions/media";
import { addToCollection } from "@/actions/collections";

interface SearchResult {
  id: number;
  title?: string;
  name?: string;
  media_type: "movie" | "tv";
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
}

export function AddToCollectionSearch({ collectionId }: { collectionId: number }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [addingId, setAddingId] = useState<number | null>(null);
  const router = useRouter();

  const search = useCallback(
    (() => {
      let timeout: NodeJS.Timeout;
      return (q: string) => {
        clearTimeout(timeout);
        if (!q.trim()) { setResults([]); return; }
        timeout = setTimeout(async () => {
          setLoading(true);
          try {
            const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
            const data = await res.json();
            setResults(data.results || []);
          } catch { setResults([]); }
          setLoading(false);
        }, 400);
      };
    })(),
    []
  );

  async function handleAdd(result: SearchResult) {
    setAddingId(result.id);
    try {
      const media = await addMediaFromTMDB(String(result.id), result.media_type);
      await addToCollection(collectionId, media.id);
      router.refresh();
      setQuery("");
      setResults([]);
    } catch (err) { console.error(err); }
    setAddingId(null);
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Seriye eklemek için film/dizi ara..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); search(e.target.value); }}
          className="pl-10"
        />
      </div>
      {(results.length > 0 || loading) && (
        <div className="glass rounded-xl border border-border/50 divide-y divide-border/50 max-h-64 overflow-y-auto">
          {loading && results.length === 0 && (
            <div className="p-4 text-center text-sm text-muted-foreground">Aranıyor...</div>
          )}
          {results.map((r) => {
            const title = r.title || r.name || "";
            const year = (r.release_date || r.first_air_date || "").slice(0, 4);
            const poster = getPosterUrl(r.poster_path, "w92");
            return (
              <div key={`${r.media_type}-${r.id}`} className="flex items-center gap-3 p-3">
                <div className="w-8 h-12 rounded overflow-hidden bg-muted flex-shrink-0">
                  {poster ? (
                    <img src={poster} alt={title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      {r.media_type === "movie" ? <Film className="w-3 h-3" /> : <Tv className="w-3 h-3" />}
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{title}</p>
                  <div className="flex items-center gap-1.5">
                    <Badge variant="outline" className="text-[10px] px-1 py-0">
                      {r.media_type === "movie" ? "Film" : "Dizi"}
                    </Badge>
                    {year && <span className="text-xs text-muted-foreground">{year}</span>}
                  </div>
                </div>
                <button
                  onClick={() => handleAdd(r)}
                  disabled={addingId === r.id}
                  className="p-1.5 rounded-md bg-primary/20 text-primary hover:bg-primary/30 transition-colors disabled:opacity-50"
                >
                  {addingId === r.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
