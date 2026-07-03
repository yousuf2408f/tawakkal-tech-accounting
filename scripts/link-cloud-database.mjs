import { execSync } from "node:child_process";
import { readFileSync, existsSync } from "node:fs";

console.log(`
Cloud database setup
====================

This links your project to Prisma Postgres (online) and writes DATABASE_URL to .env.

Steps:
  1. A browser window will open — sign in to Prisma Data Platform
  2. Create or pick a Postgres database
  3. The CLI writes your cloud DATABASE_URL into .env
  4. Copy that exact DATABASE_URL value into Netlify environment variables

Starting prisma postgres link...
`);

try {
  execSync("npx prisma postgres link --force", { stdio: "inherit" });
} catch {
  console.error("\nLink failed. You can also create a database at https://console.prisma.io");
  process.exit(1);
}

if (existsSync(".env")) {
  const env = readFileSync(".env", "utf8");
  const match = env.match(/^DATABASE_URL=(.+)$/m);
  if (match) {
    console.log(`
Success — copy this into Netlify → Environment variables:

  Key:   DATABASE_URL
  Value: ${match[1].replace(/^"|"$/g, "")}

Also set on Netlify:
  AUTH_SECRET = (same value as your local .env)

Then redeploy. Verify at: https://YOUR-SITE.netlify.app/api/health/auth
`);
  }
}
