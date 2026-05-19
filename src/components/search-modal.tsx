"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  CommandDialog,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Film, Tv, Search, Star, Plus, Check } from "lucide-react";
import { getPosterUrl } from "@/lib/tmdb";
import { addMediaFromTMDB } from "@/actions/media";
import { addWatchLog } from "@/actions/media";
import { addToWatchlist } from "@/actions/watchlist";

interface SearchResult {
  id: number;
  title?: string;
  name?: string;
  media_type: "movie" | "tv";
  poster_path: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average: number;
}

export function SearchModal() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Log Modal State
  const [logMedia, setLogMedia] = useState<SearchResult | null>(null);
  const [logDate, setLogDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [logRating, setLogRating] = useState("");
  const [logNotes, setLogNotes] = useState("");
  const [isLogging, setIsLogging] = useState(false);

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, []);

  const searchDebounced = useCallback(
    (() => {
      let timeout: NodeJS.Timeout;
      return (q: string) => {
        clearTimeout(timeout);
        if (!q.trim()) {
          setResults([]);
          return;
        }
        timeout = setTimeout(async () => {
          setLoading(true);
          try {
            const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
            const data = await res.json();
            setResults(data.results || []);
          } catch {
            setResults([]);
          }
          setLoading(false);
        }, 400);
      };
    })(),
    []
  );

  function handleQueryChange(value: string) {
    setQuery(value);
    searchDebounced(value);
  }

  async function handleSelect(result: SearchResult, action: "watched" | "watchlist") {
    if (action === "watched") {
      setOpen(false);
      setLogMedia(result);
      setLogDate(new Date().toISOString().split("T")[0]);
      setLogRating("");
      setLogNotes("");
      return;
    }

    try {
      const media = await addMediaFromTMDB(String(result.id), result.media_type);
      await addToWatchlist({ mediaId: media.id });

      setOpen(false);
      setQuery("");
      setResults([]);
      router.refresh();
    } catch (err) {
      console.error(err);
    }
  }

  async function submitLog() {
    if (!logMedia) return;
    setIsLogging(true);
    try {
      const media = await addMediaFromTMDB(String(logMedia.id), logMedia.media_type);
      await addWatchLog({
        mediaId: media.id,
        watchedDate: new Date(logDate).toISOString(),
        userRating: logRating ? parseInt(logRating) : undefined,
        notes: logNotes.trim() || undefined,
      });

      setLogMedia(null);
      setQuery("");
      setResults([]);
      router.refresh();
    } catch (err) {
      console.error(err);
    } finally {
      setIsLogging(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-4 py-2 rounded-xl glass text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
      >
        <Search className="w-4 h-4" />
        <span>Ara...</span>
        <kbd className="ml-4 text-xs bg-muted px-1.5 py-0.5 rounded font-mono">⌘K</kbd>
      </button>

      <CommandDialog open={open} onOpenChange={setOpen} className="sm:max-w-2xl">
        <CommandInput
          placeholder="Film veya dizi ara..."
          value={query}
          onValueChange={handleQueryChange}
        />
        <CommandList>
          <CommandEmpty>
            {loading ? "Aranıyor..." : query ? "Sonuç bulunamadı." : "Aramak için yazın."}
          </CommandEmpty>
          {results.length > 0 && (
            <CommandGroup heading="Sonuçlar">
              {results.map((r) => {
                const title = r.title || r.name || "";
                const year = (r.release_date || r.first_air_date || "").slice(0, 4);
                const poster = getPosterUrl(r.poster_path, "w92");

                return (
                  <CommandItem
                    key={`${r.media_type}-${r.id}`}
                    value={`${title} ${year}`}
                    className="flex items-center gap-4 py-3 cursor-pointer group"
                  >
                    <div className="w-12 h-16 rounded-md overflow-hidden bg-muted flex-shrink-0 shadow-sm">
                      {poster ? (
                        <img src={poster} alt={title} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground/30">
                          {r.media_type === "movie" ? <Film className="w-5 h-5" /> : <Tv className="w-5 h-5" />}
                        </div>
                      )}
                    </div>
                    
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="text-base font-semibold truncate text-foreground/90 group-hover:text-primary transition-colors">
                        {title}
                      </p>
                      <div className="flex flex-wrap items-center gap-2 mt-1.5">
                        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 font-medium">
                          {r.media_type === "movie" ? "Film" : "Dizi"}
                        </Badge>
                        {year && <span className="text-xs text-muted-foreground font-medium">{year}</span>}
                        {r.vote_average > 0 && (
                          <span className="flex items-center gap-1 text-xs font-medium text-amber">
                            <Star className="w-3 h-3 fill-amber text-amber" /> 
                            {r.vote_average.toFixed(1)}
                          </span>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 flex-shrink-0 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelect(r, "watched");
                        }}
                        className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">İzledim</span>
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelect(r, "watchlist");
                        }}
                        className="flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-lg bg-amber/10 text-amber hover:bg-amber/20 transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span className="hidden sm:inline">Listeye Ekle</span>
                      </button>
                    </div>
                  </CommandItem>
                );
              })}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>

      <Dialog open={!!logMedia} onOpenChange={(open) => !open && setLogMedia(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>İzleme Detayları</DialogTitle>
            <DialogDescription>
              "{logMedia?.title || logMedia?.name}" için izleme tarihi, puan ve notlarınızı girin.
            </DialogDescription>
          </DialogHeader>
          
          <div className="flex flex-col gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="date">Ne zaman izlediniz?</Label>
              <Input 
                id="date" 
                type="date" 
                value={logDate} 
                onChange={(e) => setLogDate(e.target.value)} 
                max={new Date().toISOString().split("T")[0]}
              />
            </div>
            
            <div className="flex flex-col gap-2">
              <Label htmlFor="rating">Puanınız (1-10)</Label>
              <Input 
                id="rating" 
                type="number" 
                min="1" 
                max="10" 
                placeholder="Örn: 8"
                value={logRating} 
                onChange={(e) => setLogRating(e.target.value)} 
              />
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="notes">Kısa Notlar (Opsiyonel)</Label>
              <Textarea 
                id="notes" 
                placeholder="Film/Dizi hakkında ne düşünüyorsunuz?"
                value={logNotes} 
                onChange={(e) => setLogNotes(e.target.value)}
                className="resize-none h-20"
              />
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setLogMedia(null)} disabled={isLogging}>
              İptal
            </Button>
            <Button onClick={submitLog} disabled={isLogging || !logDate}>
              {isLogging ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
