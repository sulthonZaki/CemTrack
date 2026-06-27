import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export const { handlers, signIn, signOut, auth } = NextAuth({
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 8,
  },
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          if (!credentials?.username || !credentials?.password) return null;

          const user = await prisma.user.findUnique({
            where: { username: credentials.username as string },
          });

          console.log("User found:", user ? user.username : "NOT FOUND");
          console.log("User status:", user?.status);

          if (!user) return null;
          if (user.status === "NONAKTIF") return null;

          const passwordMatch = await bcrypt.compare(
            credentials.password as string,
            user.password
          );

          console.log("Password match:", passwordMatch);

          if (!passwordMatch) return null;

          await prisma.auditLog.create({
            data: {
              userId: user.id,
              aksi: "LOGIN",
              modul: "AUTH",
              deskripsi: `User ${user.username} berhasil login`,
            },
          });

          return {
            id: String(user.id),
            name: user.namaLengkap,
            username: user.username,
            role: user.role,
          };
        } catch (error) {
          console.error("Authorize error:", error);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.username = (user as any).username;
        token.role = (user as any).role;
        token.namaLengkap = user.name;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        (session.user as any).id = token.id;
        (session.user as any).username = token.username;
        (session.user as any).role = token.role;
        (session.user as any).namaLengkap = token.namaLengkap;
      }
      return session;
    },
  },
});