import { TRPCError } from "@trpc/server";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

export const userRouter = createTRPCRouter({
  /**
   * Get current authenticated user from database
   * This is the main query used throughout the app
   */
  getCurrentUser: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
      include: {
        profile: true,
        followers: {
          include: {
            follower: {
              include: {
                profile: true,
              },
            },
          },
        },
        following: {
          include: {
            followee: {
              include: {
                profile: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found in database. Please contact support.",
      });
    }

    return user;
  }),
});

