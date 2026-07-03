export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const { applyAuthEnvDefaults } = await import("@/lib/auth-env");
  applyAuthEnvDefaults();

  const { bootstrapAuthDatabase } = await import("@/lib/default-admin");
  await bootstrapAuthDatabase().catch((error) => {
    console.error("[auth] database bootstrap skipped:", error);
  });
}
