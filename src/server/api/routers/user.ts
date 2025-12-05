import { TRPCError } from "@trpc/server";
import { z } from "zod";
<<<<<<< HEAD
import { createTRPCRouter, protectedProcedure, publicProcedure } from "~/server/api/trpc";
import { LinkType } from "@prisma/client";
=======
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import { LinkType, PrismaClient } from "@prisma/client";
import { isProfane, isUrlProfane, containsProfanity } from "~/server/lib/profanity";

/**
 * Helper function to flag a user for profanity
 * Creates or increments the numOffences in flagged_users table
 */
async function flagUserForProfanity(db: PrismaClient, userId: number) {
  await db.flaggedUser.upsert({
    where: { userId },
    create: { userId, numOffences: 1 },
    update: { numOffences: { increment: 1 } },
  });
}
>>>>>>> 24620c43c2be317201889540cccd9d7b00385290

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

const searchSchema = z.object({
  query: z.string().min(1).max(100),
});

const addUserInterestSchema = z.object({
  interestName: z.string().min(1).max(255).trim(),
  subcategoryName: z.string().min(1).max(100).trim(),
});

const removeUserInterestSchema = z.object({
  interestId: z.number(),
});

const updateCoverImageSchema = z.object({
  imageUrl: z.string().url("Please enter a valid URL"),
});


const getPublicProfileSchema = z.object({
  userId: z.number(),
});

const toggleOpenToConnectionsSchema = z.object({
  openToConnections: z.boolean(),
});

export const userRouter = createTRPCRouter({
  /**
   * Profile overview for the authenticated user
   * return val includes profile, links, interests, and follower/following counts
   */
  getProfileOverview: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
      select: {
        username: true,
        profile: true,
        userLinks: {
          include: {
            link: true,
          },
        },
        userInterests: {
          include: {
            interest: {
              include: {
                subcategory: true,
              },
            },
          },
        },
        _count: {
          select: {
            followers: true,
            following: true,
          },
        },
      },
    });

    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    return {
      username: user.username,
      profile: user.profile,
      links: user.userLinks,
      interests: user.userInterests,
      followerCount: user._count.followers,
      followingCount: user._count.following,
    };
  }),

  /**
   * Get public profile for any user by their user ID
   * Returns profile data visible to other users, including shared interests
   */
  getPublicProfile: protectedProcedure
    .input(getPublicProfileSchema)
    .query(async ({ ctx, input }) => {
      // Get the current authenticated user's interests for comparison
      const currentUser = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
        include: {
          userInterests: {
            select: { interestId: true },
          },
        },
      });

      if (!currentUser) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Current user not found",
        });
      }

      const currentUserInterestIds = new Set(
        currentUser.userInterests.map((interest) => interest.interestId),
      );

      // Get the target user's public profile
      const user = await ctx.db.user.findUnique({
        where: { id: input.userId },
        select: {
          id: true,
          username: true,
          profile: true,
          userLinks: {
            include: {
              link: true,
            },
          },
          userInterests: {
            include: {
              interest: {
                include: {
                  subcategory: true,
                },
              },
            },
          },
          _count: {
            select: {
              followers: true,
              following: true,
            },
          },
        },
      });

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Check if current user is following this user
      const isFollowing = await ctx.db.follower.findUnique({
        where: {
          followerId_followeeId: {
            followerId: currentUser.id,
            followeeId: user.id,
          },
        },
      });

      // Calculate shared interests
      const sharedInterests = user.userInterests
        .filter(({ interestId }) => currentUserInterestIds.has(interestId))
        .map(({ interest }) => interest.interestString);

      // Calculate compatibility (% of current user's interests that are shared)
      const compatibility =
        currentUserInterestIds.size === 0
          ? 0
          : Math.round((sharedInterests.length / currentUserInterestIds.size) * 100);

      return {
        id: user.id,
        username: user.username,
        profile: user.profile,
        links: user.userLinks,
        interests: user.userInterests,
        followerCount: user._count.followers,
        followingCount: user._count.following,
        isFollowing: !!isFollowing,
        sharedInterests,
        compatibility,
        isOwnProfile: currentUser.id === user.id,
      };
    }),

  /**
   * Get public profile without authentication
   * Anyone can view this - designed for QR code sharing
   * Returns basic profile data without viewer-specific features
   */
  getPublicProfileUnauthenticated: publicProcedure
    .input(getPublicProfileSchema)
    .query(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({
        where: { id: input.userId },
        select: {
          id: true,
          username: true,
          profile: true,
          userLinks: {
            include: {
              link: true,
            },
          },
          userInterests: {
            include: {
              interest: {
                include: {
                  subcategory: true,
                },
              },
            },
          },
          _count: {
            select: {
              followers: true,
              following: true,
            },
          },
        },
      });

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      return {
        id: user.id,
        username: user.username,
        profile: user.profile,
        links: user.userLinks,
        interests: user.userInterests,
        followerCount: user._count.followers,
        followingCount: user._count.following,
      };
    }),

  /**
   * Get current authenticated user with profile from database
   * Returns only user and profile data
   */
  getCurrentUser: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
      include: {
        profile: true,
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
   * Get the current user's openToConnections setting
   */
  getOpenToConnections: protectedProcedure.query(async ({ ctx }) => {
    const profile = await ctx.db.profile.findFirst({
      where: {
        user: { clerkId: ctx.userId },
      },
      select: {
        openToConnections: true,
      },
    });

    // Default to true if no profile exists yet
    return { openToConnections: profile?.openToConnections ?? true };
  }),

  /**
   * Get current user's social links
   */
  getUserLinks: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
      select: {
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
        message: "User not found",
      });
    }

    return user.userLinks;
  }),

  /**
   * Get current user's interests
   */
  getUserInterests: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
      select: {
        userInterests: {
          include: {
            interest: {
              include: {
                subcategory: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    return user.userInterests;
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

      // Check for profanity in profile fields
      if (containsProfanity(input.firstName, input.lastName, input.bio)) {
        await flagUserForProfanity(ctx.db, currentUser.id);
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

      // Check for profanity in the URL
      if (isUrlProfane(input.url)) {
        await flagUserForProfanity(ctx.db, currentUser.id);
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

  /**
   * Search for existing interests (for autocomplete)
   */
  searchInterests: protectedProcedure
    .input(searchSchema)
    .query(async ({ ctx, input }) => {
      const interests = await ctx.db.interest.findMany({
        where: {
          interestString: {
            contains: input.query,
            mode: "insensitive",
          },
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
        take: 10,
      });

      return interests;
    }),

  /**
   * Search for existing subcategories (for autocomplete)
   */
  searchSubcategories: protectedProcedure
    .input(searchSchema)
    .query(async ({ ctx, input }) => {
      const subcategories = await ctx.db.subcategory.findMany({
        where: {
          name: {
            contains: input.query,
            mode: "insensitive",
          },
        },
        orderBy: {
          interests: {
            _count: "desc",
          },
        },
        take: 10,
      });

      return subcategories;
    }),

  /**
   * Add an interest to the current user
   * Creates subcategory and interest if they don't exist (case-insensitive)
   * Checks for profanity and flags the user/interest accordingly
   */
  addUserInterest: protectedProcedure
    .input(addUserInterestSchema)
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

      // Check for profanity separately for subcategory and interest
      const subcategoryProfane = isProfane(input.subcategoryName);
      const interestProfane = isProfane(input.interestName);
      const hasProfanity = subcategoryProfane || interestProfane;

      // Find or create subcategory (case-insensitive)
      let subcategory = await ctx.db.subcategory.findFirst({
        where: {
          name: {
            equals: input.subcategoryName,
            mode: "insensitive",
          },
        },
      });

      if (!subcategory) {
        subcategory = await ctx.db.subcategory.create({
          data: { 
            name: input.subcategoryName,
            markedProfane: subcategoryProfane,
          },
        });
      } else if (subcategoryProfane && !subcategory.markedProfane) {
        // If existing subcategory becomes profane, mark it
        subcategory = await ctx.db.subcategory.update({
          where: { id: subcategory.id },
          data: { markedProfane: true },
        });
      }

      // Find or create interest under this subcategory (case-insensitive)
      let interest = await ctx.db.interest.findFirst({
        where: {
          subcategoryId: subcategory.id,
          interestString: {
            equals: input.interestName,
            mode: "insensitive",
          },
        },
      });

      if (!interest) {
        interest = await ctx.db.interest.create({
          data: {
            subcategoryId: subcategory.id,
            interestString: input.interestName,
            markedProfane: interestProfane,
          },
        });
      } else if (interestProfane && !interest.markedProfane) {
        // If existing interest becomes profane, mark it
        interest = await ctx.db.interest.update({
          where: { id: interest.id },
          data: { markedProfane: true },
        });
      }

      // Flag the user if profanity was detected
      if (hasProfanity) {
        await flagUserForProfanity(ctx.db, currentUser.id);
      }

      // Check if user already has this interest
      const existingUserInterest = await ctx.db.userInterest.findUnique({
        where: {
          userId_interestId: {
            userId: currentUser.id,
            interestId: interest.id,
          },
        },
      });

      if (existingUserInterest) {
        throw new TRPCError({
          code: "CONFLICT",
          message: "You already have this interest",
        });
      }

      // Link interest to user
      await ctx.db.userInterest.create({
        data: {
          userId: currentUser.id,
          interestId: interest.id,
        },
      });

      return { interest, subcategory };
    }),

  /**
   * Remove an interest from the current user
   */
  removeUserInterest: protectedProcedure
    .input(removeUserInterestSchema)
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

      await ctx.db.userInterest.delete({
        where: {
          userId_interestId: {
            userId: currentUser.id,
            interestId: input.interestId,
          },
        },
      });

      return { success: true };
    }),

  /**
   * Update the current user's cover/banner image URL
   */
  updateCoverImage: protectedProcedure
    .input(updateCoverImageSchema)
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

      return ctx.db.user.update({
        where: { clerkId: ctx.userId },
        data: {
          profile: {
            upsert: {
              create: { profileImageBannerUrl: input.imageUrl },
              update: { profileImageBannerUrl: input.imageUrl },
            },
          },
        },
        include: { profile: true },
      });
    }),

  /**
   * Toggle the current user's openToConnections setting
   */
  toggleOpenToConnections: protectedProcedure
    .input(toggleOpenToConnectionsSchema)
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

      return ctx.db.user.update({
        where: { clerkId: ctx.userId },
        data: {
          profile: {
            upsert: {
              create: { openToConnections: input.openToConnections },
              update: { openToConnections: input.openToConnections },
            },
          },
        },
        include: { profile: true },
      });
    }),
});
