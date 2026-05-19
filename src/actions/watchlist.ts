"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

async function getUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Oturum bulunamadı");
  return session.user.id;
}

export async function addToWatchlist(data: {
  mediaId: number;
  priority?: string;
  notes?: string;
}) {
  const userId = await getUserId();

  const maxOrder = await prisma.watchlist.aggregate({
    where: { userId },
    _max: { sortOrder: true },
  });

  await prisma.watchlist.upsert({
    where: {
      userId_mediaId: { userId, mediaId: data.mediaId },
    },
    update: {
      priority: data.priority || "medium",
      notes: data.notes || null,
    },
    create: {
      userId,
      mediaId: data.mediaId,
      priority: data.priority || "medium",
      notes: data.notes || null,
      sortOrder: (maxOrder._max.sortOrder || 0) + 1,
    },
  });

  revalidatePath("/liste");
}

export async function removeFromWatchlist(watchlistId: number) {
  const userId = await getUserId();

  await prisma.watchlist.deleteMany({
    where: { id: watchlistId, userId },
  });

  revalidatePath("/liste");
}

export async function updateWatchlistPriority(watchlistId: number, priority: string) {
  const userId = await getUserId();

  await prisma.watchlist.updateMany({
    where: { id: watchlistId, userId },
    data: { priority },
  });

  revalidatePath("/liste");
}

export async function moveToWatched(watchlistId: number) {
  const userId = await getUserId();

  const item = await prisma.watchlist.findFirst({
    where: { id: watchlistId, userId },
  });

  if (!item) return;

  await prisma.watchLog.create({
    data: {
      userId,
      mediaId: item.mediaId,
      watchedDate: new Date(),
    },
  });

  await prisma.watchlist.delete({
    where: { id: watchlistId },
  });

  revalidatePath("/liste");
  revalidatePath("/panel");
}
