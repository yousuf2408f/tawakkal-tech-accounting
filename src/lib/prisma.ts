import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";
import { isLocalDatabaseUrl, isNetlifyRuntime, isProductionRuntime } from "@/lib/auth-env";

function isServerlessRuntime(): boolean {
  return (
    isProductionRuntime() ||
    isNetlifyRuntime() ||
    Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)
  );
}

declare global {
  var prisma: PrismaClient | undefined;
}

function isPrismaProxyUrl(url: string): boolean {
  return url.startsWith("prisma://") || url.startsWith("prisma+postgres://");
}

function extractDirectUrlFromPrismaPostgres(url: string): string | null {
  try {
    const apiKey = new URL(url).searchParams.get("api_key");
    if (!apiKey) return null;

    const payload = JSON.parse(Buffer.from(apiKey, "base64url").toString("utf8")) as {
      databaseUrl?: string;
    };

    return payload.databaseUrl ?? null;
  } catch {
    return null;
  }
}

function shouldUseProxyClient(url: string): boolean {
  if (!isPrismaProxyUrl(url)) return false;
  // Local `prisma dev` HTTP URLs cannot run Prisma ORM queries — use direct TCP instead.
  if (isLocalDatabaseUrl(url)) return false;
  return true;
}

function createDirectClient(connectionString: string) {
  const pool = new Pool({
    connectionString,
    ssl: isServerlessRuntime() && !isLocalDatabaseUrl(connectionString)
      ? { rejectUnauthorized: false }
      : undefined,
    max: isServerlessRuntime() ? 1 : 10,
  });
  return new PrismaClient({ adapter: new PrismaPg(pool) });
}

function createProxyClient(url: string) {
  return new PrismaClient({ accelerateUrl: url });
}

function createClient(url: string) {
  return shouldUseProxyClient(url) ? createProxyClient(url) : createDirectClient(url);
}

function buildConnectionCandidates(): string[] {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  const serverless = isServerlessRuntime();
  const candidates: string[] = [];

  const addCandidate = (url?: string) => {
    if (!url) return;
    if (serverless && isLocalDatabaseUrl(url)) return;
    if (!shouldUseProxyClient(url) && isPrismaProxyUrl(url)) return;
    if (!candidates.includes(url)) candidates.push(url);
  };

  addCandidate(databaseUrl);

  // Local `prisma dev` embeds the direct TCP URL inside the prisma+postgres api_key.
  if (!serverless && databaseUrl?.startsWith("prisma+postgres://")) {
    addCandidate(extractDirectUrlFromPrismaPostgres(databaseUrl) ?? undefined);
  }

  return candidates;
}

async function connectToDatabase(): Promise<PrismaClient> {
  const candidates = buildConnectionCandidates();

  if (candidates.length === 0) {
    throw new Error(
      "No usable DATABASE_URL found. For local dev: add DATABASE_URL to .env.local and run `npx prisma dev`. For Netlify: set a cloud DATABASE_URL from `npm run db:cloud:link`."
    );
  }

  let lastError: unknown;

  for (const url of candidates) {
    const client = createClient(url);
    try {
      await client.$queryRaw`SELECT 1`;
      return client;
    } catch (error) {
      lastError = error;
      console.error("Database connection failed:", error);
      await client.$disconnect().catch(() => {});
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Could not connect to the database with DATABASE_URL.");
}

let prismaClient: PrismaClient | undefined;
let prismaClientPromise: Promise<PrismaClient> | undefined;

function cachePrismaClient(client: PrismaClient) {
  prismaClient = client;
  global.prisma = client;
  return client;
}

async function getOrCreatePrismaClient(): Promise<PrismaClient> {
  if (prismaClient) return prismaClient;
  if (global.prisma) {
    prismaClient = global.prisma;
    return prismaClient;
  }

  if (!prismaClientPromise) {
    prismaClientPromise = connectToDatabase().then(cachePrismaClient);
  }

  return prismaClientPromise;
}

/** Shared Prisma client for auth and API routes. */
export async function getPrisma(): Promise<PrismaClient> {
  return getOrCreatePrismaClient();
}

export const prisma = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    if (prismaClient) {
      const value = Reflect.get(prismaClient, prop, prismaClient);
      return typeof value === "function" ? value.bind(prismaClient) : value;
    }

    throw new Error("Prisma client is not ready yet. Use getPrisma() in async code.");
  },
});
