"use server";

import { prisma } from "../../lib/db";
import { cookies } from "next/headers";

async function getCurrentUserId() {
  const cookieStore = await cookies();
  const userId = cookieStore.get("userId")?.value;
  if (!userId) throw new Error("Not authenticated");
  return userId;
}

export async function getUserSettings() {
  const userId = await getCurrentUserId();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { username: true, avatar: true },
  });
  
  return {
    username: user?.username ?? "",
    avatar: user?.avatar ? Buffer.from(user.avatar).toString("base64") : null,
  };
}

export async function updateUsername(username: string) {
  const userId = await getCurrentUserId();
  
  if (!username || username.length < 3) {
    return { error: "Username must be at least 3 characters" };
  }
  
  const existing = await prisma.user.findUnique({
    where: { username },
    select: { id: true },
  });
  
  if (existing && existing.id !== userId) {
    return { error: "Username already taken" };
  }
  
  await prisma.user.update({
    where: { id: userId },
    data: { username },
  });
  
  return { success: true };
}

export async function updateAvatar(base64Data: string) {
  const userId = await getCurrentUserId();
  
  const base64 = base64Data.replace(/^data:image\/\w+;base64,/, "");
  const buffer = Buffer.from(base64, "base64");
  
  // Max 100KB for compressed avatar
  if (buffer.length > 100 * 1024) {
    return { error: "Image too large. Please compress further." };
  }
  
  await prisma.user.update({
    where: { id: userId },
    data: { avatar: buffer },
  });
  
  return { success: true };
}
