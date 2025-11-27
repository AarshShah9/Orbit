import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";

const updateProfileSchema = z.object({
  username: z.string().min(3, "Username must be at least 3 characters").max(50),
  firstName: z.string().max(100).optional().nullable(),
  lastName: z.string().max(100).optional().nullable(),
  birthday: z.date().optional().nullable(),
  bio: z.string().optional().nullable(),
});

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

  /**
   * Update current user's profile information
   */
  updateProfile: protectedProcedure
    .input(updateProfileSchema)
    .mutation(async ({ ctx, input }) => {
      // Get current user to find their database ID
      const currentUser = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
      });

      if (!currentUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Check username uniqueness (exclude current user)
      const existingUser = await ctx.db.user.findFirst({
        where: {
          username: input.username,
          NOT: { clerkId: ctx.userId },
        },
      });

      if (existingUser) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "Username is already taken",
        });
      }

      // Update user and profile in a transaction
      return ctx.db.user.update({
        where: { clerkId: ctx.userId },
        data: {
          username: input.username,
          profile: {
            upsert: {
              create: {
                firstName: input.firstName,
                lastName: input.lastName,
                birthday: input.birthday,
                bio: input.bio,
              },
              update: {
                firstName: input.firstName,
                lastName: input.lastName,
                birthday: input.birthday,
                bio: input.bio,
              },
            },
          },
        },
        include: { profile: true },
      });
    }),
});

