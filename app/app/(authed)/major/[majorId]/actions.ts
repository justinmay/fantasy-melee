"use server";

import { prisma } from "../../../lib/db";

export async function getMajor(majorId: string) {
  const major = await prisma.major.findUnique({
    where: { id: majorId },
    include: {
      placements: {
        include: {
          player: {
            select: {
              id: true,
              tag: true,
              name: true,
              country: true,
              mains: true,
              lastKnownRank: true,
            },
          },
        },
        orderBy: [
          { placement: { sort: "asc", nulls: "last" } },
          { player: { lastKnownRank: "asc" } },
        ],
      },
    },
  });

  if (!major) {
    return { error: "Major not found" };
  }

  const hasResults = major.placements.some((p) => p.placement !== null);

  return {
    major: {
      id: major.id,
      name: major.name,
      logoUrl: major.logoUrl,
      size: major.size,
      country: major.country,
      location: major.location,
      startDate: major.startDate,
      endDate: major.endDate,
      hasResults,
      placements: major.placements.map((p) => ({
        id: p.id,
        placement: p.placement,
        player: p.player,
      })),
    },
  };
}
