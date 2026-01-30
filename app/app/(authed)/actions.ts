"use server";

import { prisma } from "../lib/db";
import { cookies } from "next/headers";

async function getCurrentUserId() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

export async function getSidebarData() {
  const userId = await getCurrentUserId();

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { username: true, avatar: true },
  });

  const memberships = await prisma.leagueMember.findMany({
    where: { userId },
    include: {
      league: {
        select: { id: true, name: true },
      },
    },
  });

  return {
    username: user?.username ?? "User",
    avatar: user?.avatar ? Buffer.from(user.avatar).toString("base64") : null,
    leagues: memberships.map((m) => ({
      id: m.league.id,
      name: m.league.name,
    })),
  };
}

export async function logout() {
  const cookieStore = await cookies();
  cookieStore.delete("userId");
}
