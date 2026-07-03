import { NextResponse } from "next/server";
import {
  describeAuthHealthIssue,
  getAuthHealthIssues,
  isNetlifyRuntime,
  isProductionRuntime,
  resolveAuthSecret,
  resolveAuthUrl,
  resolveDatabaseUrl,
} from "@/lib/auth-env";
import { getPrisma } from "@/lib/prisma";
import { DEFAULT_ADMIN_EMAIL } from "@/lib/default-admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const issues = getAuthHealthIssues();
  let databaseConnected = false;
  let adminExists = false;
  let databaseError: string | undefined;

  if (!issues.includes("missing_database_url") && !issues.includes("localhost_database_url")) {
    try {
      const prisma = await getPrisma();
      await prisma.$queryRaw`SELECT 1`;
      databaseConnected = true;

      const admin = await prisma.user.findUnique({
        where: { email: DEFAULT_ADMIN_EMAIL },
        select: { id: true, isActive: true },
      });
      adminExists = Boolean(admin?.isActive);
    } catch (error) {
      databaseError = error instanceof Error ? error.message : "Unknown database error";
    }
  }

  const ok =
    issues.length === 0 &&
    databaseConnected &&
    adminExists &&
    Boolean(resolveAuthSecret());

  return NextResponse.json(
    {
      ok,
      runtime: {
        nodeEnv: process.env.NODE_ENV ?? "unknown",
        netlify: isNetlifyRuntime(),
        production: isProductionRuntime(),
      },
      auth: {
        hasSecret: Boolean(resolveAuthSecret()),
        authUrl: resolveAuthUrl() ?? null,
      },
      database: {
        configured: Boolean(resolveDatabaseUrl()),
        connected: databaseConnected,
        adminExists,
        error: databaseError ?? null,
      },
      issues: issues.map((issue) => ({
        code: issue,
        message: describeAuthHealthIssue(issue),
      })),
    },
    { status: ok ? 200 : 503 }
  );
}
