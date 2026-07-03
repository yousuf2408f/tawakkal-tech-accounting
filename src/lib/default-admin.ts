import bcrypt from "bcryptjs";
import type { PrismaClient } from "@/generated/prisma/client";
import { getPrisma } from "@/lib/prisma";

export const DEFAULT_ADMIN_EMAIL =
  process.env.ADMIN_EMAIL?.trim().toLowerCase() ?? "admintawakkaltech@gmail.com";
export const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD ?? "tawakkaltech2026";
export const DEFAULT_ADMIN_NAME = process.env.ADMIN_NAME ?? "Tawakkal Tech Admin";

const LOGIN_ALIASES = new Set([
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_NAME.toLowerCase(),
  "admin",
  "tawakkal",
  "tawakkaltech",
]);

export function normalizeLoginIdentifier(identifier: string): string {
  const trimmed = identifier.trim();
  const lowered = trimmed.toLowerCase();

  if (LOGIN_ALIASES.has(lowered)) {
    return DEFAULT_ADMIN_EMAIL;
  }

  return trimmed;
}

export function matchesDefaultAdminCredentials(
  identifier: string,
  password: string
): boolean {
  const normalized = normalizeLoginIdentifier(identifier).toLowerCase();
  return normalized === DEFAULT_ADMIN_EMAIL && password === DEFAULT_ADMIN_PASSWORD;
}

export async function ensureDefaultAdmin(prisma: PrismaClient): Promise<void> {
  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);

  await prisma.user.upsert({
    where: { email: DEFAULT_ADMIN_EMAIL },
    update: {
      name: DEFAULT_ADMIN_NAME,
      password: passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
    create: {
      name: DEFAULT_ADMIN_NAME,
      email: DEFAULT_ADMIN_EMAIL,
      password: passwordHash,
      role: "SUPER_ADMIN",
      isActive: true,
    },
  });
}

export async function ensureDefaultAdminIfMissing(prisma: PrismaClient): Promise<void> {
  const existing = await prisma.user.findUnique({
    where: { email: DEFAULT_ADMIN_EMAIL },
    select: { id: true },
  });

  if (!existing) {
    await ensureDefaultAdmin(prisma);
  }
}

export async function repairDefaultAdminPassword(
  prisma: PrismaClient,
  userId: string,
  password: string
): Promise<boolean> {
  if (password !== DEFAULT_ADMIN_PASSWORD) return false;

  const passwordHash = await bcrypt.hash(DEFAULT_ADMIN_PASSWORD, 10);
  await prisma.user.update({
    where: { id: userId },
    data: {
      password: passwordHash,
      isActive: true,
      role: "SUPER_ADMIN",
    },
  });

  return true;
}

/** Ensures the default admin exists when the database is reachable. */
export async function bootstrapAuthDatabase(): Promise<void> {
  const prisma = await getPrisma();
  await ensureDefaultAdminIfMissing(prisma);
}
