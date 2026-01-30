"use server";

import { prisma } from "../../../lib/db";

export async function getPlayer(playerId: string) {
  const player = await prisma.player.findUnique({
    where: { id: playerId },
    include: {
      placements: {
        include: {
          major: {
            select: {
              id: true,
              name: true,
              logoUrl: true,
              size: true,
              country: true,
              location: true,
              startDate: true,
              endDate: true,
            },
          },
        },
        orderBy: { major: { startDate: "desc" } },
      },
    },
  });

  if (!player) {
    return { error: "Player not found" };
  }

  const now = new Date();
  const upcomingTournaments = player.placements
    .filter((p) => new Date(p.major.startDate) > now)
    .sort((a, b) => new Date(a.major.startDate).getTime() - new Date(b.major.startDate).getTime());

  const pastTournaments = player.placements
    .filter((p) => new Date(p.major.endDate) <= now)
    .sort((a, b) => new Date(b.major.startDate).getTime() - new Date(a.major.startDate).getTime());

  return {
    player: {
      id: player.id,
      tag: player.tag,
      name: player.name,
      country: player.country,
      mains: player.mains,
      lastKnownRank: player.lastKnownRank,
      upcomingTournaments: upcomingTournaments.map((p) => ({
        id: p.id,
        placement: p.placement,
        major: p.major,
      })),
      pastTournaments: pastTournaments.map((p) => ({
        id: p.id,
        placement: p.placement,
        major: p.major,
      })),
    },
  };
}
