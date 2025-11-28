import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { LinkType } from "@prisma/client";

const updateProfileSchema = z.object({
  firstName: z.string().max(100).optional().nullable(),
  lastName: z.string().max(100).optional().nullable(),
  birthday: z.date().optional().nullable(),
  bio: z.string().optional().nullable(),
});

const addSocialLinkSchema = z.object({
  linkType: z.nativeEnum(LinkType),
  url: z.string().url("Please enter a valid URL"),
});

const removeSocialLinkSchema = z.object({
  linkId: z.number(),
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
        userLinks: {
          include: {
            link: true,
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

      // Update user and profile in a transaction
      return ctx.db.user.update({
        where: { clerkId: ctx.userId },
        data: {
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

  /**
   * Add a social link to the current user's profile
   */
  addSocialLink: protectedProcedure
    .input(addSocialLinkSchema)
    .mutation(async ({ ctx, input }) => {
      const currentUser = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
      });

      if (!currentUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Create the link and associate it with the user
      const link = await ctx.db.link.create({
        data: {
          linkType: input.linkType,
          url: input.url,
          users: {
            create: {
              userId: currentUser.id,
            },
          },
        },
      });

      return link;
    }),

  /**
   * Remove a social link from the current user's profile
   */
  removeSocialLink: protectedProcedure
    .input(removeSocialLinkSchema)
    .mutation(async ({ ctx, input }) => {
      const currentUser = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
      });

      if (!currentUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Delete the user-link association and the link itself
      await ctx.db.userLink.delete({
        where: {
          userId_linkId: {
            userId: currentUser.id,
            linkId: input.linkId,
          },
        },
      });

      // Also delete the orphaned link
      await ctx.db.link.delete({
        where: { id: input.linkId },
      });

      return { success: true };
    }),
});

