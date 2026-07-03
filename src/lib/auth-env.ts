const DEV_AUTH_SECRET = "local-dev-auth-secret-do-not-use-in-production";

function trim(value: string | undefined): string | undefined {
  const next = value?.trim();
  return next || undefined;
}

export function isNetlifyRuntime(): boolean {
  return Boolean(process.env.NETLIFY);
}

export function isProductionRuntime(): boolean {
  return process.env.NODE_ENV === "production" || isNetlifyRuntime();
}

/** Netlify sets URL / DEPLOY_PRIME_URL automatically; localhost stays for dev. */
export function resolveAuthUrl(): string | undefined {
  const candidates = [
    trim(process.env.AUTH_URL),
    trim(process.env.NEXTAUTH_URL),
    trim(process.env.URL),
    trim(process.env.DEPLOY_PRIME_URL),
    trim(process.env.DEPLOY_URL),
  ];

  for (const candidate of candidates) {
    if (candidate) return candidate.replace(/\/$/, "");
  }

  if (!isProductionRuntime()) {
    return "http://localhost:3000";
  }

  return undefined;
}

export function resolveAuthSecret(): string | undefined {
  const secret = trim(process.env.AUTH_SECRET) ?? trim(process.env.NEXTAUTH_SECRET);
  if (secret) return secret;

  if (!isProductionRuntime()) {
    return DEV_AUTH_SECRET;
  }

  return undefined;
}

export function isLocalDatabaseUrl(url: string): boolean {
  try {
    if (url.startsWith("prisma://") || url.startsWith("prisma+postgres://")) {
      const hostname = new URL(url).hostname;
      return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
    }

    const normalized = url.replace(/^postgres(ql)?:\/\//, "https://");
    const hostname = new URL(normalized).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
  } catch {
    return false;
  }
}

export function resolveDatabaseUrl(): string | undefined {
  return trim(process.env.DATABASE_URL);
}

/** Apply resolved auth env vars so Auth.js and libraries see consistent values. */
export function applyAuthEnvDefaults(): void {
  const secret = resolveAuthSecret();
  const url = resolveAuthUrl();

  if (secret) {
    process.env.AUTH_SECRET ??= secret;
    process.env.NEXTAUTH_SECRET ??= secret;
  }

  if (url) {
    process.env.AUTH_URL ??= url;
    process.env.NEXTAUTH_URL ??= url;
  }
}

export type AuthHealthIssue =
  | "missing_auth_secret"
  | "missing_auth_url"
  | "missing_database_url"
  | "localhost_database_url";

export function getAuthHealthIssues(): AuthHealthIssue[] {
  const issues: AuthHealthIssue[] = [];

  if (!resolveAuthSecret()) issues.push("missing_auth_secret");
  if (isProductionRuntime() && !resolveAuthUrl()) issues.push("missing_auth_url");

  const databaseUrl = resolveDatabaseUrl();
  if (!databaseUrl) {
    issues.push("missing_database_url");
  } else if (isProductionRuntime() && isLocalDatabaseUrl(databaseUrl)) {
    issues.push("localhost_database_url");
  }

  return issues;
}

export function describeAuthHealthIssue(issue: AuthHealthIssue): string {
  switch (issue) {
    case "missing_auth_secret":
      return "AUTH_SECRET is not set in production.";
    case "missing_auth_url":
      return "AUTH_URL could not be resolved. Set AUTH_URL to your Netlify site URL.";
    case "missing_database_url":
      return "DATABASE_URL is not set.";
    case "localhost_database_url":
      return "DATABASE_URL points to localhost. Run `npm run db:cloud:link` and use that cloud URL on Netlify.";
  }
}
