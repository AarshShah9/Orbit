import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, modProcedure, protectedProcedure } from "~/server/api/trpc";
import { clerkClient } from "@clerk/nextjs/server";

const deleteUserSchema = z.object({
  userId: z.number(),
});

const deleteInterestSchema = z.object({
  interestId: z.number(),
});

const deleteSubcategorySchema = z.object({
  subcategoryId: z.number(),
});

export const modRouter = createTRPCRouter({
  /**
   * Get the current user's role
   * This is used by the frontend to determine if mod navigation should be shown
   */
  getCurrentUserRole: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
      select: { role: true },
    });

    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    return { role: user.role };
  }),

  /**
   * Get all flagged users with their offence counts and user details
   */
  getFlaggedUsers: modProcedure.query(async ({ ctx }) => {
    const flaggedUsers = await ctx.db.flaggedUser.findMany({
      include: {
        user: {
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
        },
      },
      orderBy: {
        numOffences: "desc",
      },
    });

    return flaggedUsers;
  }),

  /**
   * Get all interests marked as profane
   */
  getFlaggedInterests: modProcedure.query(async ({ ctx }) => {
    const flaggedInterests = await ctx.db.interest.findMany({
      where: {
        markedProfane: true,
      },
      include: {
        subcategory: true,
        _count: {
          select: { userInterests: true },
        },
      },
      orderBy: {
        userInterests: {
          _count: "desc",
        },
      },
    });

    return flaggedInterests;
  }),

  /**
   * Delete a user (ban them)
   * Cannot delete yourself or other moderators
   */
  deleteUser: modProcedure
    .input(deleteUserSchema)
    .mutation(async ({ ctx, input }) => {
      // Get the current mod's database ID
      const currentMod = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
        select: { id: true },
      });

      if (!currentMod) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Moderator not found",
        });
      }

      // Prevent self-deletion
      if (currentMod.id === input.userId) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "You cannot delete your own account",
        });
      }

      // Check if user exists and get their role and clerkId
      const userToDelete = await ctx.db.user.findUnique({
        where: { id: input.userId },
        select: { id: true, role: true, clerkId: true },
      });

      if (!userToDelete) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Prevent deleting other moderators
      if (userToDelete.role === "MODERATOR") {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Cannot delete moderator accounts",
        });
      }

      // Delete from Clerk first
      try {
        const clerk = await clerkClient();
        await clerk.users.deleteUser(userToDelete.clerkId);
      } catch (error) {
        console.error("Failed to delete user from Clerk:", error);
        // Continue with database deletion even if Clerk deletion fails
        // (user might have been manually deleted from Clerk already)
      }

      // Delete the user from database (cascades to profile, followers, etc.)
      await ctx.db.user.delete({
        where: { id: input.userId },
      });

      return { success: true, deletedUserId: input.userId };
    }),

  /**
   * Delete an interest
   * This will also remove the interest from all users who had it
   */
  deleteInterest: modProcedure
    .input(deleteInterestSchema)
    .mutation(async ({ ctx, input }) => {
      // Check if interest exists
      const interest = await ctx.db.interest.findUnique({
        where: { id: input.interestId },
      });

      if (!interest) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Interest not found",
        });
      }

      // Delete the interest (cascades to user_interests)
      await ctx.db.interest.delete({
        where: { id: input.interestId },
      });

      return { success: true, deletedInterestId: input.interestId };
    }),

  /**
   * Get all subcategories marked as profane
   */
  getFlaggedSubcategories: modProcedure.query(async ({ ctx }) => {
    const flaggedSubcategories = await ctx.db.subcategory.findMany({
      where: {
        markedProfane: true,
      },
      include: {
        _count: {
          select: { interests: true },
        },
      },
      orderBy: {
        interests: {
          _count: "desc",
        },
      },
    });

    return flaggedSubcategories;
  }),

  /**
   * Delete a subcategory
   * This will also delete all interests under it (and remove from users)
   */
  deleteSubcategory: modProcedure
    .input(deleteSubcategorySchema)
    .mutation(async ({ ctx, input }) => {
      // Check if subcategory exists
      const subcategory = await ctx.db.subcategory.findUnique({
        where: { id: input.subcategoryId },
      });

      if (!subcategory) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Subcategory not found",
        });
      }

      // Delete the subcategory (cascades to interests -> user_interests)
      await ctx.db.subcategory.delete({
        where: { id: input.subcategoryId },
      });

      return { success: true, deletedSubcategoryId: input.subcategoryId };
    }),
});

