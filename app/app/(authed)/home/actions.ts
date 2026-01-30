"use server";

import { prisma } from "../../lib/db";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

async function getCurrentUserId() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

export async function getMyLeagues() {
  const userId = await getCurrentUserId();

  const memberships = await prisma.leagueMember.findMany({
    where: { userId },
    include: {
      league: {
        include: {
          commissioner: { select: { username: true } },
          _count: { select: { members: true } },
        },
      },
    },
  });

  return memberships.map((m) => ({
    id: m.league.id,
    name: m.league.name,
    commissioner: m.league.commissioner.username,
    memberCount: m.league._count.members,
    joinedAt: m.joinedAt,
  }));
}

export async function createLeague(formData: FormData) {
  const userId = await getCurrentUserId();
  const name = formData.get("name") as string;

  if (!name || name.trim().length === 0) {
    return { error: "League name is required" };
  }

  const league = await prisma.league.create({
    data: {
      name: name.trim(),
      commissionerId: userId,
      members: {
        create: { userId },
      },
    },
  });

  revalidatePath("/home");
  return { success: true, leagueId: league.id };
}

export async function getUpcomingMajors(limit: number = 5) {
  const now = new Date();

  const majors = await prisma.major.findMany({
    where: {
      startDate: { gte: now },
    },
    include: {
      placements: {
        where: {
          player: { lastKnownRank: { not: null } },
        },
        include: {
          player: { select: { id: true, tag: true, lastKnownRank: true } },
        },
        orderBy: { player: { lastKnownRank: "asc" } },
      },
    },
    orderBy: { startDate: "asc" },
    take: limit,
  });

  return majors.map((major) => ({
    ...major,
    notablePlayers: major.placements.slice(0, 5).map((p) => p.player),
    totalPlayers: major.placements.length,
  }));
}
