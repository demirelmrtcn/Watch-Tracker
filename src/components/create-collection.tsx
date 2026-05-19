"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Plus, Loader2, RefreshCw, CheckCircle2 } from "lucide-react";
import { createCollection, getCollectionCoverSuggestions } from "@/actions/collections";
import { getPosterUrl } from "@/lib/tmdb";
import { cn } from "@/lib/utils";

export function CreateCollectionButton() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  
  // Kapak Görselleri State
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [pageIndex, setPageIndex] = useState(0);
  const [tmdbPage, setTmdbPage] = useState(1);
  const [selectedCover, setSelectedCover] = useState<string | null>(null);
  const [loadingCovers, setLoadingCovers] = useState(false);
  const router = useRouter();

  // Seri ismine göre otomatik görsel arama
  useEffect(() => {
    if (!name.trim()) {
      setSuggestions([]);
      setSelectedCover(null);
      return;
    }

    const timer = setTimeout(async () => {
      setLoadingCovers(true);
      try {
        const results = await getCollectionCoverSuggestions(name.trim(), 1);
        setSuggestions(results);
        setPageIndex(0);
        setTmdbPage(1);
        // Otomatik olarak ilk görseli seç (kullanıcı uğraşmasın diye, opsiyonel)
        if (results.length > 0 && !selectedCover) {
          setSelectedCover(results[0]);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoadingCovers(false);
      }
    }, 600); // 600ms debounce

    return () => clearTimeout(timer);
  }, [name]); // Sadece isim değiştiğinde tetiklenir

  const handleRefreshCovers = async (e: React.MouseEvent) => {
    e.preventDefault(); // Formu submit etmesini engelle
    if (suggestions.length === 0 || loadingCovers) return;
    
    const nextIndex = pageIndex + 1;
    
    // Eğer yerel state'teki görseller bittiyse (veya bitmek üzereyse), yeni sayfa çek
    if (nextIndex * 3 >= suggestions.length) {
      setLoadingCovers(true);
      try {
        const nextTmdbPage = tmdbPage + 1;
        const newResults = await getCollectionCoverSuggestions(name.trim(), nextTmdbPage);
        
        // Yeni sayfadan daha önce eklenmemiş görselleri filtrele
        const uniqueNewResults = newResults.filter(p => !suggestions.includes(p));
        
        if (uniqueNewResults.length === 0) {
          // Başka sonuç yoksa veya yeni resim yoksa en başa (0) dön
          setPageIndex(0);
        } else {
          // Yeni sonuçları ekle ve indexi ilerlet
          setSuggestions(prev => [...prev, ...uniqueNewResults]);
          setTmdbPage(nextTmdbPage);
          setPageIndex(nextIndex);
        }
      } catch (err) {
        console.error("Yeni görseller çekilirken hata:", err);
        setPageIndex(0);
      } finally {
        setLoadingCovers(false);
      }
    } else {
      // Hala yerel görsellerimiz varsa index'i artır
      setPageIndex(nextIndex);
    }
  };

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);

    await createCollection({ 
      name: name.trim(), 
      description: description.trim() || undefined,
      posterPath: selectedCover || undefined
    });

    setLoading(false);
    setOpen(false);
    setName("");
    setDescription("");
    setSelectedCover(null);
    setSuggestions([]);
    setTmdbPage(1);
    setPageIndex(0);
    router.refresh();
  }

  const visibleCovers = suggestions.slice(pageIndex * 3, pageIndex * 3 + 3);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Yeni Seri
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Yeni Seri Oluştur</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-5 mt-2">
          <div className="space-y-2">
            <Label>Seri Adı</Label>
            <Input
              placeholder="örn. Marvel, Star Wars, Nolan Filmleri..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="bg-background"
            />
          </div>
          <div className="space-y-2">
            <Label>Açıklama</Label>
            <Textarea
              placeholder="İsteğe bağlı açıklama..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              className="bg-background resize-none"
            />
          </div>

          {/* Kapak Görseli Seçimi */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                Kapak Görseli
                {loadingCovers && <Loader2 className="w-3 h-3 animate-spin text-muted-foreground" />}
              </Label>
              {suggestions.length > 3 && (
                <button
                  type="button"
                  onClick={handleRefreshCovers}
                  className="text-xs flex items-center gap-1 text-muted-foreground hover:text-primary transition-colors"
                >
                  <RefreshCw className="w-3 h-3" />
                  Değiştir
                </button>
              )}
            </div>

            {visibleCovers.length > 0 ? (
              <div className="grid grid-cols-3 gap-3">
                {visibleCovers.map((path) => (
                  <button
                    key={path}
                    type="button"
                    onClick={() => setSelectedCover(path)}
                    className={cn(
                      "relative aspect-[2/3] rounded-md overflow-hidden ring-offset-2 ring-offset-background transition-all",
                      selectedCover === path ? "ring-2 ring-primary scale-[1.02]" : "hover:ring-2 hover:ring-primary/50 opacity-70 hover:opacity-100"
                    )}
                  >
                    <img
                      src={getPosterUrl(path, "w154")}
                      alt="Kapak önerisi"
                      className="object-cover w-full h-full"
                    />
                    {selectedCover === path && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center">
                        <CheckCircle2 className="w-6 h-6 text-white drop-shadow-md" />
                      </div>
                    )}
                  </button>
                ))}
              </div>
            ) : (
              <div className="h-[120px] rounded-md border border-dashed flex items-center justify-center text-sm text-muted-foreground bg-muted/20">
                {name.length > 1 ? (loadingCovers ? "Görseller aranıyor..." : "Görsel bulunamadı") : "Seri adı girince öneriler burada çıkar"}
              </div>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={loading || !name.trim()}>
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Oluştur
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
