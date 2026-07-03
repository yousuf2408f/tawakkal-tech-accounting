import { execSync } from "node:child_process";

function trim(value) {
  const next = value?.trim();
  return next || undefined;
}

function isLocalDatabaseUrl(url) {
  try {
    if (url.startsWith("prisma://") || url.startsWith("prisma+postgres://")) {
      const hostname = new URL(url).hostname;
      return hostname === "localhost" || hostname === "127.0.0.1";
    }

    const normalized = url.replace(/^postgres(ql)?:\/\//, "https://");
    const hostname = new URL(normalized).hostname;
    return hostname === "localhost" || hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

function verifyProductionEnv() {
  const errors = [];

  if (!trim(process.env.AUTH_SECRET) && !trim(process.env.NEXTAUTH_SECRET)) {
    errors.push(
      "AUTH_SECRET is missing. In Netlify: Site configuration → Environment variables → add AUTH_SECRET."
    );
  }

  const databaseUrl = trim(process.env.DATABASE_URL);
  if (!databaseUrl) {
    errors.push(
      "DATABASE_URL is missing. Run `npm run db:cloud:link` locally, then paste the cloud DATABASE_URL into Netlify."
    );
  } else if (isLocalDatabaseUrl(databaseUrl)) {
    errors.push(
      "DATABASE_URL still points to localhost. Replace it with your cloud URL from `npm run db:cloud:link`."
    );
  }

  if (trim(process.env.DIRECT_DATABASE_URL)) {
    errors.push(
      "Remove DIRECT_DATABASE_URL from Netlify. This project only uses DATABASE_URL in production."
    );
  }

  const authUrl =
    trim(process.env.AUTH_URL) ??
    trim(process.env.NEXTAUTH_URL) ??
    trim(process.env.URL) ??
    trim(process.env.DEPLOY_PRIME_URL);

  if (!authUrl) {
    errors.push(
      "AUTH_URL is missing and Netlify URL was not detected. Set AUTH_URL to https://YOUR-SITE.netlify.app"
    );
  } else {
    process.env.AUTH_URL ??= authUrl.replace(/\/$/, "");
    process.env.NEXTAUTH_URL ??= process.env.AUTH_URL;
    console.log(`Using AUTH_URL=${process.env.AUTH_URL}`);
  }

  if (errors.length > 0) {
    console.error("\nNetlify auth/database environment check failed:\n");
    for (const error of errors) {
      console.error(`  • ${error}`);
    }
    console.error("\nFix these in Netlify → Site configuration → Environment variables, then redeploy.\n");
    process.exit(1);
  }
}

function run(command) {
  console.log(`\n> ${command}`);
  execSync(command, { stdio: "inherit", env: process.env });
}

const isNetlify = process.env.NETLIFY === "true";

if (!isNetlify) {
  console.log("Skipping Netlify prebuild checks (not running on Netlify).");
  process.exit(0);
}

console.log("Running Netlify production prebuild checks...");
verifyProductionEnv();

console.log("Generating Prisma client...");
run("npx prisma generate");

console.log("Syncing database schema for production...");
run("npx prisma db push");

console.log("Ensuring default admin user exists...");
run("npx tsx prisma/seed.ts");

console.log("Netlify prebuild checks completed successfully.");
