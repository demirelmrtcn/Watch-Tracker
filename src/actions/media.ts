"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { getMovieDetail, getTVDetail } from "@/lib/tmdb";

async function getUserId() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Oturum bulunamadı");
  return session.user.id;
}

export async function addMediaFromTMDB(tmdbId: string, mediaType: "movie" | "tv") {
  const existing = await prisma.media.findFirst({
    where: { tmdbId, mediaType },
  });
  if (existing) return existing;

  if (mediaType === "movie") {
    const detail = await getMovieDetail(Number(tmdbId));
    if (!detail) throw new Error("Film bilgisi alınamadı");

    return prisma.media.create({
      data: {
        tmdbId,
        title: detail.title,
        originalTitle: detail.original_title,
        mediaType: "movie",
        posterPath: detail.poster_path,
        backdropPath: detail.backdrop_path,
        overview: detail.overview,
        releaseDate: detail.release_date,
        tmdbRating: detail.vote_average,
        runtime: detail.runtime,
        genres: JSON.stringify(detail.genres.map((g) => g.name)),
      },
    });
  } else {
    const detail = await getTVDetail(Number(tmdbId));
    if (!detail) throw new Error("Dizi bilgisi alınamadı");

    return prisma.media.create({
      data: {
        tmdbId,
        title: detail.name,
        originalTitle: detail.original_name,
        mediaType: "tv",
        posterPath: detail.poster_path,
        backdropPath: detail.backdrop_path,
        overview: detail.overview,
        releaseDate: detail.first_air_date,
        tmdbRating: detail.vote_average,
        runtime: detail.episode_run_time?.[0] || null,
        genres: JSON.stringify(detail.genres.map((g) => g.name)),
      },
    });
  }
}

export async function addWatchLog(data: {
  mediaId: number;
  watchedDate: string;
  seasonNumber?: number;
  episodeNumber?: number;
  userRating?: number;
  notes?: string;
}) {
  const userId = await getUserId();

  await prisma.watchLog.create({
    data: {
      userId,
      mediaId: data.mediaId,
      watchedDate: new Date(data.watchedDate),
      seasonNumber: data.seasonNumber || null,
      episodeNumber: data.episodeNumber || null,
      userRating: data.userRating || null,
      notes: data.notes || null,
    },
  });

  revalidatePath("/panel");
  revalidatePath(`/detay/${data.mediaId}`);
}

export async function updateWatchLog(logId: number, data: {
  watchedDate: string;
  seasonNumber?: number;
  episodeNumber?: number;
  userRating?: number;
  notes?: string;
}) {
  const userId = await getUserId();

  await prisma.watchLog.update({
    where: { id: logId, userId },
    data: {
      watchedDate: new Date(data.watchedDate),
      seasonNumber: data.seasonNumber || null,
      episodeNumber: data.episodeNumber || null,
      userRating: data.userRating || null,
      notes: data.notes || null,
    },
  });

  const log = await prisma.watchLog.findUnique({ where: { id: logId } });
  if (log) {
    revalidatePath(`/detay/${log.mediaId}`);
  }
  revalidatePath("/panel");
}

export async function deleteWatchLog(logId: number) {
  const userId = await getUserId();

  await prisma.watchLog.deleteMany({
    where: { id: logId, userId },
  });

  revalidatePath("/panel");
}

export async function updateSeasonProgress(data: {
  mediaId: number;
  seasonNumber: number;
  totalEpisodes: number;
  watchedEpisodes: number;
  status?: string;
}) {
  const userId = await getUserId();

  await prisma.seasonProgress.upsert({
    where: {
      userId_mediaId_seasonNumber: {
        userId,
        mediaId: data.mediaId,
        seasonNumber: data.seasonNumber,
      },
    },
    update: {
      watchedEpisodes: data.watchedEpisodes,
      totalEpisodes: data.totalEpisodes,
      status: data.watchedEpisodes >= data.totalEpisodes ? "completed" : (data.status || "watching"),
    },
    create: {
      userId,
      mediaId: data.mediaId,
      seasonNumber: data.seasonNumber,
      totalEpisodes: data.totalEpisodes,
      watchedEpisodes: data.watchedEpisodes,
      status: data.watchedEpisodes >= data.totalEpisodes ? "completed" : "watching",
    },
  });

  revalidatePath(`/detay/${data.mediaId}`);
  revalidatePath("/panel");
}
