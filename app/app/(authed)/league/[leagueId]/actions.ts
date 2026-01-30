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

export async function getLeague(leagueId: string) {
  const userId = await getCurrentUserId();

  const membership = await prisma.leagueMember.findUnique({
    where: {
      userId_leagueId: { userId, leagueId },
    },
  });

  if (!membership) {
    return { error: "You are not a member of this league" };
  }

  const league = await prisma.league.findUnique({
    where: { id: leagueId },
    include: {
      commissioner: { select: { id: true, username: true } },
      members: {
        include: {
          user: { select: { id: true, username: true, email: true, avatar: true } },
        },
        orderBy: { joinedAt: "asc" },
      },
    },
  });

  if (!league) {
    return { error: "League not found" };
  }

  return {
    league: {
      id: league.id,
      name: league.name,
      commissioner: league.commissioner,
      members: league.members.map((m) => ({
        id: m.user.id,
        username: m.user.username,
        email: m.user.email,
        avatar: m.user.avatar ? Buffer.from(m.user.avatar).toString("base64") : null,
        joinedAt: m.joinedAt,
      })),
      isCommissioner: league.commissionerId === userId,
      createdAt: league.createdAt,
      benchSize: league.benchSize,
      activePlayerLimit: league.activePlayerLimit,
    },
  };
}

export async function searchUsers(query: string, leagueId: string) {
  if (!query || query.length < 2) {
    return [];
  }

  const currentMembers = await prisma.leagueMember.findMany({
    where: { leagueId },
    select: { userId: true },
  });

  const memberIds = currentMembers.map((m) => m.userId);

  const users = await prisma.user.findMany({
    where: {
      AND: [
        {
          OR: [
            { username: { contains: query, mode: "insensitive" } },
            { email: { contains: query, mode: "insensitive" } },
          ],
        },
        { id: { notIn: memberIds } },
      ],
    },
    select: { id: true, username: true, email: true },
    take: 10,
  });

  return users;
}

export async function getLeaguePublic(leagueId: string) {
  const userId = await getCurrentUserId();

  const league = await prisma.league.findUnique({
    where: { id: leagueId },
    include: {
      commissioner: { select: { id: true, username: true } },
      _count: { select: { members: true } },
    },
  });

  if (!league) {
    return { error: "League not found" };
  }

  const membership = await prisma.leagueMember.findUnique({
    where: {
      userId_leagueId: { userId, leagueId },
    },
  });

  return {
    league: {
      id: league.id,
      name: league.name,
      commissioner: league.commissioner,
      memberCount: league._count.members,
    },
    isMember: !!membership,
  };
}

export async function joinLeague(leagueId: string) {
  const userId = await getCurrentUserId();

  const league = await prisma.league.findUnique({
    where: { id: leagueId },
  });

  if (!league) {
    return { error: "League not found" };
  }

  const existingMember = await prisma.leagueMember.findUnique({
    where: {
      userId_leagueId: { userId, leagueId },
    },
  });

  if (existingMember) {
    return { error: "You are already a member of this league" };
  }

  await prisma.leagueMember.create({
    data: { userId, leagueId },
  });

  revalidatePath(`/league/${leagueId}`);
  return { success: true };
}

export async function updateLeagueSettings(
  leagueId: string,
  settings: { benchSize: number; activePlayerLimit: number | null }
) {
  const userId = await getCurrentUserId();

  const league = await prisma.league.findUnique({
    where: { id: leagueId },
  });

  if (!league) {
    return { error: "League not found" };
  }

  if (league.commissionerId !== userId) {
    return { error: "Only the commissioner can update league settings" };
  }

  await prisma.league.update({
    where: { id: leagueId },
    data: {
      benchSize: settings.benchSize,
      activePlayerLimit: settings.activePlayerLimit,
    },
  });

  revalidatePath(`/league/${leagueId}`);
  return { success: true };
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

export async function getNextTournamentWithRosters(leagueId: string) {
  const userId = await getCurrentUserId();

  const membership = await prisma.leagueMember.findUnique({
    where: { userId_leagueId: { userId, leagueId } },
  });

  if (!membership) {
    return { error: "You are not a member of this league" };
  }

  const now = new Date();

  const nextMajor = await prisma.major.findFirst({
    where: { startDate: { gte: now } },
    orderBy: { startDate: "asc" },
    include: {
      placements: {
        select: { playerId: true },
      },
    },
  });

  if (!nextMajor) {
    return { tournament: null };
  }

  const attendingPlayerIds = new Set(nextMajor.placements.map((p) => p.playerId));

  const leagueMembers = await prisma.leagueMember.findMany({
    where: { leagueId },
    include: {
      user: { select: { id: true, username: true, avatar: true } },
      roster: {
        include: {
          player: {
            select: { id: true, tag: true, lastKnownRank: true, mains: true },
          },
        },
      },
    },
  });

  const membersWithPlayers = leagueMembers.map((member) => ({
    id: member.user.id,
    username: member.user.username,
    avatar: member.user.avatar ? Buffer.from(member.user.avatar).toString("base64") : null,
    players: member.roster.map((rp) => ({
      id: rp.player.id,
      tag: rp.player.tag,
      lastKnownRank: rp.player.lastKnownRank,
      mains: rp.player.mains,
      status: rp.status,
      isAttending: attendingPlayerIds.has(rp.player.id),
    })),
  }));

  const rosteredPlayerIds = new Set(
    leagueMembers.flatMap((m) => m.roster.map((rp) => rp.playerId))
  );

  const freeAgentsAttending = await prisma.player.findMany({
    where: {
      id: {
        in: Array.from(attendingPlayerIds).filter((id) => !rosteredPlayerIds.has(id)),
      },
    },
    select: {
      id: true,
      tag: true,
      lastKnownRank: true,
      mains: true,
    },
    orderBy: { lastKnownRank: "asc" },
  });

  return {
    tournament: {
      id: nextMajor.id,
      name: nextMajor.name,
      logoUrl: nextMajor.logoUrl,
      size: nextMajor.size,
      country: nextMajor.country,
      location: nextMajor.location,
      startDate: nextMajor.startDate,
      endDate: nextMajor.endDate,
    },
    members: membersWithPlayers,
    freeAgents: freeAgentsAttending,
  };
}
