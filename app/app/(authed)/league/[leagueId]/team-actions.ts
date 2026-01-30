"use server";

import { prisma } from "../../../lib/db";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

async function getCurrentUserId() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

async function getLeagueMemberId(userId: string, leagueId: string) {
  const membership = await prisma.leagueMember.findUnique({
    where: { userId_leagueId: { userId, leagueId } },
  });
  if (!membership) throw new Error("Not a member of this league");
  return membership.id;
}

export async function getUserRoster(leagueId: string) {
  const userId = await getCurrentUserId();
  const leagueMemberId = await getLeagueMemberId(userId, leagueId);

  const rosterPlayers = await prisma.rosterPlayer.findMany({
    where: { leagueMemberId },
    include: {
      player: {
        select: { id: true, tag: true, lastKnownRank: true, mains: true },
      },
    },
    orderBy: [{ status: "asc" }, { player: { lastKnownRank: "asc" } }],
  });

  return {
    roster: rosterPlayers.map((rp) => ({
      id: rp.id,
      playerId: rp.player.id,
      tag: rp.player.tag,
      status: rp.status,
      lastKnownRank: rp.player.lastKnownRank,
      mains: rp.player.mains,
    })),
  };
}

export async function searchFreeAgents(leagueId: string, query?: string) {
  const ownedPlayerIds = await prisma.rosterPlayer.findMany({
    where: {
      leagueMember: { leagueId },
    },
    select: { playerId: true },
  });

  const ownedIds = ownedPlayerIds.map((p) => p.playerId);

  const players = await prisma.player.findMany({
    where: {
      AND: [
        query ? { tag: { contains: query, mode: "insensitive" } } : {},
        { id: { notIn: ownedIds } },
        { lastKnownRank: { not: null } },
      ],
    },
    select: { id: true, tag: true, lastKnownRank: true, mains: true },
    orderBy: { lastKnownRank: "asc" },
    take: query ? 10 : 5,
  });

  return players;
}

export async function draftPlayer(leagueId: string, playerId: string) {
  const userId = await getCurrentUserId();
  const leagueMemberId = await getLeagueMemberId(userId, leagueId);

  const league = await prisma.league.findUnique({
    where: { id: leagueId },
  });

  if (!league) return { error: "League not found" };

  const currentRoster = await prisma.rosterPlayer.findMany({
    where: { leagueMemberId },
  });

  const benchCount = currentRoster.filter((p) => p.status === "BENCH").length;

  const maxRosterSize = league.benchSize + (league.activePlayerLimit ?? 999);
  if (currentRoster.length >= maxRosterSize) {
    return { error: "Roster is full. Drop a player first." };
  }

  const alreadyOwned = await prisma.rosterPlayer.findFirst({
    where: {
      leagueMember: { leagueId },
      playerId,
    },
  });

  if (alreadyOwned) {
    return { error: "This player is already owned in this league" };
  }

  const status = benchCount < league.benchSize ? "BENCH" : "ACTIVE";

  await prisma.rosterPlayer.create({
    data: {
      leagueMemberId,
      playerId,
      status,
    },
  });

  revalidatePath(`/league/${leagueId}`);
  return { success: true };
}

export async function dropPlayer(leagueId: string, rosterPlayerId: string) {
  const userId = await getCurrentUserId();
  const leagueMemberId = await getLeagueMemberId(userId, leagueId);

  const rosterPlayer = await prisma.rosterPlayer.findUnique({
    where: { id: rosterPlayerId },
  });

  if (!rosterPlayer || rosterPlayer.leagueMemberId !== leagueMemberId) {
    return { error: "Player not found on your roster" };
  }

  await prisma.rosterPlayer.delete({
    where: { id: rosterPlayerId },
  });

  revalidatePath(`/league/${leagueId}`);
  return { success: true };
}

export async function setPlayerStatus(
  leagueId: string,
  rosterPlayerId: string,
  status: "ACTIVE" | "BENCH"
) {
  const userId = await getCurrentUserId();
  const leagueMemberId = await getLeagueMemberId(userId, leagueId);

  const league = await prisma.league.findUnique({
    where: { id: leagueId },
  });

  if (!league) return { error: "League not found" };

  const rosterPlayer = await prisma.rosterPlayer.findUnique({
    where: { id: rosterPlayerId },
  });

  if (!rosterPlayer || rosterPlayer.leagueMemberId !== leagueMemberId) {
    return { error: "Player not found on your roster" };
  }

  if (status === "ACTIVE" && league.activePlayerLimit !== null) {
    const activeCount = await prisma.rosterPlayer.count({
      where: { leagueMemberId, status: "ACTIVE" },
    });
    if (activeCount >= league.activePlayerLimit) {
      return { error: "Active roster is full. Bench a player first." };
    }
  }

  if (status === "BENCH") {
    const benchCount = await prisma.rosterPlayer.count({
      where: { leagueMemberId, status: "BENCH" },
    });
    if (benchCount >= league.benchSize) {
      return { error: "Bench is full. Activate or drop a player first." };
    }
  }

  await prisma.rosterPlayer.update({
    where: { id: rosterPlayerId },
    data: { status },
  });

  revalidatePath(`/league/${leagueId}`);
  return { success: true };
}
