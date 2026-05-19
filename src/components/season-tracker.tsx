"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus, Check, Loader2 } from "lucide-react";
import { updateSeasonProgress } from "@/actions/media";

interface SeasonProgressData {
  id: number;
  seasonNumber: number;
  totalEpisodes: number;
  watchedEpisodes: number;
  status: string;
}

interface SeasonTrackerProps {
  mediaId: number;
  tmdbId: string | null;
  existingProgress: SeasonProgressData[];
}

interface SeasonInfo {
  season_number: number;
  episode_count: number;
  name: string;
}

export function SeasonTracker({ mediaId, tmdbId, existingProgress }: SeasonTrackerProps) {
  const [seasons, setSeasons] = useState<SeasonInfo[]>([]);
  const [progress, setProgress] = useState<Record<number, SeasonProgressData>>({});
  const [loading, setLoading] = useState<number | null>(null);
  const router = useRouter();

  useEffect(() => {
    const map: Record<number, SeasonProgressData> = {};
    existingProgress.forEach((p) => (map[p.seasonNumber] = p));
    setProgress(map);

    if (tmdbId) {
      fetch(`/api/search?q=${tmdbId}&type=tv`)
        .catch(() => null);
    }
  }, [existingProgress, tmdbId]);

  const [seasonCount, setSeasonCount] = useState(
    existingProgress.length > 0
      ? Math.max(...existingProgress.map((p) => p.seasonNumber))
      : 1
  );

  async function updateEpisode(seasonNum: number, totalEps: number, watched: number) {
    setLoading(seasonNum);
    const clamped = Math.max(0, Math.min(watched, totalEps));

    await updateSeasonProgress({
      mediaId,
      seasonNumber: seasonNum,
      totalEpisodes: totalEps,
      watchedEpisodes: clamped,
    });

    setProgress((prev) => ({
      ...prev,
      [seasonNum]: {
        ...(prev[seasonNum] || { id: 0, seasonNumber: seasonNum }),
        totalEpisodes: totalEps,
        watchedEpisodes: clamped,
        status: clamped >= totalEps ? "completed" : "watching",
      },
    }));

    setLoading(null);
    router.refresh();
  }

  const seasonNumbers = Array.from(
    { length: Math.max(seasonCount, ...Object.keys(progress).map(Number)) },
    (_, i) => i + 1
  );

  return (
    <div className="space-y-3">
      {seasonNumbers.map((num) => {
        const sp = progress[num];
        const total = sp?.totalEpisodes || 10;
        const watched = sp?.watchedEpisodes || 0;
        const pct = total > 0 ? (watched / total) * 100 : 0;
        const isComplete = sp?.status === "completed";

        return (
          <Card key={num} className="glass border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium">Sezon {num}</h3>
                  {isComplete && (
                    <Badge variant="secondary" className="text-xs text-emerald-500 bg-emerald-500/10">
                      <Check className="w-3 h-3 mr-1" />
                      Tamamlandı
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {watched}/{total} bölüm
                </span>
              </div>

              <Progress value={pct} className="h-2 mb-3" />

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0"
                  disabled={watched <= 0 || loading === num}
                  onClick={() => updateEpisode(num, total, watched - 1)}
                >
                  <Minus className="w-3 h-3" />
                </Button>

                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 w-8 p-0"
                  disabled={watched >= total || loading === num}
                  onClick={() => updateEpisode(num, total, watched + 1)}
                >
                  <Plus className="w-3 h-3" />
                </Button>

                {loading === num && <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />}

                <div className="ml-auto flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">Toplam:</span>
                  <input
                    type="number"
                    min={1}
                    value={total}
                    onChange={(e) => {
                      const newTotal = parseInt(e.target.value) || 1;
                      updateEpisode(num, newTotal, Math.min(watched, newTotal));
                    }}
                    className="w-14 h-8 text-xs text-center bg-muted border border-border rounded-md"
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}

      <Button
        variant="outline"
        size="sm"
        onClick={() => setSeasonCount((prev) => prev + 1)}
        className="w-full"
      >
        <Plus className="w-3 h-3 mr-2" />
        Sezon Ekle
      </Button>
    </div>
  );
}
