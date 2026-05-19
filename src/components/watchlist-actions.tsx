"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { MoreVertical, Check, Trash2, ArrowUp, ArrowRight, ArrowDown } from "lucide-react";
import { removeFromWatchlist, updateWatchlistPriority, moveToWatched } from "@/actions/watchlist";

interface WatchlistActionsProps {
  watchlistId: number;
  currentPriority: string;
}

export function WatchlistActions({ watchlistId, currentPriority }: WatchlistActionsProps) {
  const router = useRouter();

  async function handlePriority(priority: string) {
    await updateWatchlistPriority(watchlistId, priority);
    router.refresh();
  }

  async function handleWatched() {
    await moveToWatched(watchlistId);
    router.refresh();
  }

  async function handleRemove() {
    await removeFromWatchlist(watchlistId);
    router.refresh();
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
            <MoreVertical className="w-4 h-4" />
          </Button>
        }
      />
      <DropdownMenuContent align="end">
        <DropdownMenuItem onClick={handleWatched} className="gap-2">
          <Check className="w-4 h-4 text-emerald-500" />
          İzledim
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handlePriority("high")}
          disabled={currentPriority === "high"}
          className="gap-2"
        >
          <ArrowUp className="w-4 h-4 text-red-500" />
          Yüksek Öncelik
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handlePriority("medium")}
          disabled={currentPriority === "medium"}
          className="gap-2"
        >
          <ArrowRight className="w-4 h-4 text-yellow-500" />
          Orta Öncelik
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handlePriority("low")}
          disabled={currentPriority === "low"}
          className="gap-2"
        >
          <ArrowDown className="w-4 h-4 text-green-500" />
          Düşük Öncelik
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleRemove} className="gap-2 text-destructive">
          <Trash2 className="w-4 h-4" />
          Listeden Kaldır
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
