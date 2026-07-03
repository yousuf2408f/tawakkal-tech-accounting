import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { CredentialsSignin } from "next-auth";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { applyAuthEnvDefaults, resolveAuthSecret } from "@/lib/auth-env";
import { getPrisma } from "@/lib/prisma";
import {
  DEFAULT_ADMIN_EMAIL,
  DEFAULT_ADMIN_NAME,
  ensureDefaultAdminIfMissing,
  matchesDefaultAdminCredentials,
  normalizeLoginIdentifier,
  repairDefaultAdminPassword,
} from "@/lib/default-admin";

applyAuthEnvDefaults();

const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Email or username is required"),
  password: z.string().min(1, "Password is required"),
});

class DatabaseUnavailableError extends CredentialsSignin {
  code = "database_unavailable";
}

class InvalidCredentialsError extends CredentialsSignin {
  code = "invalid_credentials";
}

const authSecret = resolveAuthSecret();
if (!authSecret) {
  console.error(
    "[auth] AUTH_SECRET is missing in production. Set AUTH_SECRET in Netlify environment variables."
  );
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  secret: authSecret,
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24 * 7,
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        identifier: { label: "Email or Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const parsed = loginSchema.safeParse(rawCredentials);
        if (!parsed.success) throw new InvalidCredentialsError();

        const { identifier, password } = parsed.data;
        const loginId = normalizeLoginIdentifier(identifier);

        try {
          const prisma = await getPrisma();
          await ensureDefaultAdminIfMissing(prisma);

          const user = await prisma.user.findFirst({
            where: {
              OR: [
                { email: { equals: loginId, mode: "insensitive" } },
                { name: { equals: loginId, mode: "insensitive" } },
              ],
            },
          });

          if (!user || !user.isActive) {
            throw new InvalidCredentialsError();
          }

          let validPassword = await bcrypt.compare(password, user.password);

          if (
            !validPassword &&
            user.email.toLowerCase() === DEFAULT_ADMIN_EMAIL
          ) {
            validPassword = await repairDefaultAdminPassword(
              prisma,
              user.id,
              password
            );
          }

          if (!validPassword) {
            throw new InvalidCredentialsError();
          }

          try {
            await prisma.user.update({
              where: { id: user.id },
              data: { lastLogin: new Date() },
            });
          } catch (updateError) {
            console.error("[auth] lastLogin update failed:", updateError);
          }

          return {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
          };
        } catch (error) {
          if (error instanceof CredentialsSignin) {
            throw error;
          }

          console.error("[auth] authorize database error:", error);

          if (
            process.env.NODE_ENV !== "production" &&
            matchesDefaultAdminCredentials(identifier, password)
          ) {
            return {
              id: "bootstrap-admin",
              name: DEFAULT_ADMIN_NAME,
              email: DEFAULT_ADMIN_EMAIL,
              role: "SUPER_ADMIN",
            };
          }

          throw new DatabaseUnavailableError();
        }
      },
    }),
  ],
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = Boolean(auth?.user);
      const isLogin = nextUrl.pathname === "/login";
      const isProtected =
        nextUrl.pathname === "/" ||
        nextUrl.pathname.startsWith("/dashboard") ||
        nextUrl.pathname.startsWith("/inventory") ||
        nextUrl.pathname.startsWith("/sales") ||
        nextUrl.pathname.startsWith("/purchases") ||
        nextUrl.pathname.startsWith("/customers") ||
        nextUrl.pathname.startsWith("/reports") ||
        nextUrl.pathname.startsWith("/settings");

      if (!isLoggedIn && isProtected) return false;
      if (isLoggedIn && isLogin) return Response.redirect(new URL("/dashboard", nextUrl));

      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as string | undefined;
      }
      return session;
    },
  },
});
