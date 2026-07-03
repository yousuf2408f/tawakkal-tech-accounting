import "dotenv/config";
import { ensureDefaultAdminIfMissing } from "../src/lib/default-admin";
import { getPrisma } from "../src/lib/prisma";

async function main() {
  const prisma = await getPrisma();
  await ensureDefaultAdminIfMissing(prisma);
  console.log("Admin user ready: admintawakkaltech@gmail.com");
  await prisma.$disconnect();
}

main().catch((error) => {
  console.error("Seed failed:", error);
  process.exit(1);
});
