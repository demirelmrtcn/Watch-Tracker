"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { searchMedia } from "@/lib/tmdb";

async function getUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Oturum bulunamadı");
  return session.user.id;
}

export async function createCollection(data: { name: string; description?: string; posterPath?: string }) {
  const userId = await getUserId();

  const maxOrder = await prisma.collection.aggregate({
    where: { userId },
    _max: { sortOrder: true },
  });

  const collection = await prisma.collection.create({
    data: {
      userId,
      name: data.name,
      description: data.description || null,
      posterPath: data.posterPath || null,
      sortOrder: (maxOrder._max.sortOrder || 0) + 1,
    },
  });

  revalidatePath("/seriler");
  return collection;
}

export async function updateCollection(collectionId: number, data: { name?: string; description?: string }) {
  const userId = await getUserId();

  await prisma.collection.updateMany({
    where: { id: collectionId, userId },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.description !== undefined && { description: data.description }),
    },
  });

  revalidatePath("/seriler");
  revalidatePath(`/seriler/${collectionId}`);
}

export async function deleteCollection(collectionId: number) {
  const userId = await getUserId();

  await prisma.collection.deleteMany({
    where: { id: collectionId, userId },
  });

  revalidatePath("/seriler");
}

export async function addToCollection(collectionId: number, mediaId: number) {
  const maxOrder = await prisma.collectionItem.aggregate({
    where: { collectionId },
    _max: { sortOrder: true },
  });

  await prisma.collectionItem.upsert({
    where: {
      collectionId_mediaId: { collectionId, mediaId },
    },
    update: {},
    create: {
      collectionId,
      mediaId,
      sortOrder: (maxOrder._max.sortOrder || 0) + 1,
    },
  });

  revalidatePath(`/seriler/${collectionId}`);
  revalidatePath("/seriler");
}

export async function removeFromCollection(collectionId: number, itemId: number) {
  await prisma.collectionItem.delete({
    where: { id: itemId },
  });

  revalidatePath(`/seriler/${collectionId}`);
  revalidatePath("/seriler");
}

export async function getCollectionCoverSuggestions(query: string, page: number = 1): Promise<string[]> {
  if (!query.trim()) return [];
  
  try {
    const results = await searchMedia(query, undefined, page);
    // Filtrele: sadece posteri olanları al, kopyaları temizle
    const uniquePosters = Array.from(new Set(
      results
        .filter(r => r.poster_path)
        .map(r => r.poster_path as string)
    ));
    
    // O sayfadaki tüm benzersiz posterleri döndür
    return uniquePosters;
  } catch (error) {
    console.error("Kapak önerisi alınırken hata:", error);
    return [];
  }
}
