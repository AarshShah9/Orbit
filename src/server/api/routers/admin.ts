import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { adminProcedure, createTRPCRouter } from "~/server/api/trpc";

const userIdSchema = z.object({
  userId: z.number(),
});

const searchUsersSchema = z.object({
  query: z.string().min(1).max(100),
});

export const adminRouter = createTRPCRouter({
  /**
   * List all moderators with basic profile info
   */
  getModerators: adminProcedure.query(async ({ ctx }) => {
    return ctx.db.user.findMany({
      where: { role: "MODERATOR" },
      select: {
        id: true,
        username: true,
        email: true,
        createdAt: true,
        profile: {
          select: {
            firstName: true,
            lastName: true,
            profilePhotoUrl: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  }),

  /**
   * Search users (non-admin) by username/email so they can be promoted
   */
  searchUsers: adminProcedure
    .input(searchUsersSchema)
    .query(async ({ ctx, input }) => {
      return ctx.db.user.findMany({
        where: {
          role: { not: "ADMIN" },
          OR: [
            { username: { contains: input.query, mode: "insensitive" } },
            { email: { contains: input.query, mode: "insensitive" } },
          ],
        },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
          profile: {
            select: {
              firstName: true,
              lastName: true,
              profilePhotoUrl: true,
            },
          },
        },
        take: 20,
        orderBy: { createdAt: "desc" },
      });
    }),

  /**
   * Promote a user to moderator
   */
  promoteToModerator: adminProcedure
    .input(userIdSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({
        where: { id: input.userId },
        select: { id: true, role: true },
      });

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      if (user.role === "ADMIN") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot change role for an admin account",
        });
      }

      const updated = await ctx.db.user.update({
        where: { id: input.userId },
        data: { role: "MODERATOR" },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
        },
      });

      return { success: true, user: updated };
    }),

  /**
   * Demote a moderator back to user
   */
  demoteModerator: adminProcedure
    .input(userIdSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({
        where: { id: input.userId },
        select: { id: true, role: true },
      });

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      if (user.role === "ADMIN") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot demote an admin account",
        });
      }

      if (user.role !== "MODERATOR") {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "User is not a moderator",
        });
      }

      const updated = await ctx.db.user.update({
        where: { id: input.userId },
        data: { role: "USER" },
        select: {
          id: true,
          username: true,
          email: true,
          role: true,
        },
      });

      return { success: true, user: updated };
    }),
});
