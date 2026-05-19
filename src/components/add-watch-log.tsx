"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RatingInput } from "@/components/rating-input";
import { Plus, Loader2, Edit3, Star } from "lucide-react";
import { addWatchLog, updateWatchLog } from "@/actions/media";

export interface WatchLogData {
  id: number;
  watchedDate: Date;
  userRating: number | null;
  seasonNumber: number | null;
  episodeNumber: number | null;
  notes: string | null;
}

interface AddWatchLogButtonProps {
  mediaId: number;
  mediaType: string;
  existingLog?: WatchLogData | null;
}

export function AddWatchLogButton({ mediaId, mediaType, existingLog }: AddWatchLogButtonProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [rating, setRating] = useState(existingLog?.userRating || 0);
  const [date, setDate] = useState(
    existingLog ? new Date(existingLog.watchedDate).toISOString().slice(0, 10) : new Date().toISOString().slice(0, 10)
  );
  const [season, setSeason] = useState(existingLog?.seasonNumber?.toString() || "");
  const [episode, setEpisode] = useState(existingLog?.episodeNumber?.toString() || "");
  const [notes, setNotes] = useState(existingLog?.notes || "");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    try {
      if (existingLog) {
        await updateWatchLog(existingLog.id, {
          watchedDate: date,
          seasonNumber: season ? parseInt(season) : undefined,
          episodeNumber: episode ? parseInt(episode) : undefined,
          userRating: rating || undefined,
          notes: notes || undefined,
        });
      } else {
        await addWatchLog({
          mediaId,
          watchedDate: date,
          seasonNumber: season ? parseInt(season) : undefined,
          episodeNumber: episode ? parseInt(episode) : undefined,
          userRating: rating || undefined,
          notes: notes || undefined,
        });
      }

      setOpen(false);
      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          existingLog ? (
            <Button variant="secondary" className="gap-2 font-medium">
              <Edit3 className="w-4 h-4" />
              <div className="flex items-center gap-1.5">
                <span>İzledin</span>
                {existingLog.userRating && (
                  <span className="flex items-center gap-0.5 text-amber text-xs ml-1 bg-amber/10 px-1.5 py-0.5 rounded">
                    <Star className="w-3 h-3 fill-amber" /> {existingLog.userRating}
                  </span>
                )}
              </div>
            </Button>
          ) : (
            <Button className="gap-2">
              <Plus className="w-4 h-4" />
              İzledim
            </Button>
          )
        }
      />
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{existingLog ? "İzleme Kaydını Düzenle" : "İzleme Kaydı Ekle"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Tarih</Label>
            <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>

          {mediaType === "tv" && (
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Sezon</Label>
                <Input
                  type="number"
                  placeholder="1"
                  min={1}
                  value={season}
                  onChange={(e) => setSeason(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Bölüm</Label>
                <Input
                  type="number"
                  placeholder="1"
                  min={1}
                  value={episode}
                  onChange={(e) => setEpisode(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Puanınız</Label>
            <RatingInput value={rating} onChange={setRating} size="lg" />
          </div>

          <div className="space-y-2">
            <Label>Notlar</Label>
            <Textarea
              placeholder="İsteğe bağlı not..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            Kaydet
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
