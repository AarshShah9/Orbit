import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "../trpc";

const otherUser = z.object({
  id: z.number(),
});

export const friendRouter = createTRPCRouter({
  /**
   * Adds the provided User to the Authenticated User's following list.
   * In simple words, Authenticated User will follow the User whose id is being provided.
   */
  follow: protectedProcedure
    .input(otherUser)
    .mutation(async ({ ctx, input }) => {
      // check the user sending the request exists
      const follower = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
      });
      if (!follower) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Follower user not found",
        });
      }

      // check the followee exists
      const followee = await ctx.db.user.findUnique({
        where: { id: input.id },
        include: { profile: true },
      });
      if (!followee) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Followee user not found",
        });
      }

      // check if the followee is open to connections
      if (followee.profile?.openToConnections === false) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "This user is not open to connections",
        });
      }

      // they should not be the same person
      if (follower.id === followee.id) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Cannot follow yourself",
        });
      }

      return await ctx.db.follower.create({
        data: {
          followerId: follower.id,
          followeeId: followee.id,
        },
      });
    }),

  /**
   * Removes the provided User from the Authenticated User's following list.
   * In simple words, Authenticated User will not follow the User whose id is being provided.
   */
  unfollow: protectedProcedure
    .input(otherUser)
    .mutation(async ({ ctx, input }) => {
      // check the user sending the request exists
      const follower = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
      });
      if (!follower) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Follower user not found",
        });
      }

      // check the followee exists
      const followee = await ctx.db.user.findUnique({
        where: { id: input.id },
      });
      if (!followee) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Followee user not found",
        });
      }

      // they should not be the same person
      if (follower.id === followee.id) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Cannot unfollow yourself",
        });
      }

      return await ctx.db.follower.delete({
        where: {
          followerId_followeeId: {
            followerId: follower.id,
            followeeId: followee.id,
          },
        },
      });
    }),

  /**
   * Gets all followees for the user, i.e, every other user the authenticated user follows
   */
  getAll: protectedProcedure.query(async ({ ctx }) => {
    // check the user sending the request exists
    const user = await ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
      include: {
        userInterests: {
          select: { interestId: true },
        },
      },
    });

    // throw error if user doesnt exist
    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    // record current user's interest ids
    const userInterestIds = new Set(
      user.userInterests.map((interest) => interest.interestId),
    );

    // get all of the current user's followees' profiles along with their interests
    const followees = await ctx.db.follower.findMany({
      where: { followerId: user.id },
      include: {
        followee: {
          select: {
            id: true,
            username: true,
            profile: {
              select: {
                firstName: true,
                lastName: true,
              },
            },
            userInterests: {
              select: {
                interestId: true,
                interest: {
                  select: {
                    interestString: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    // return all followee subprofiles, where subprofile includes the followee's username, name, shared interests and compatibility score
    // note: the compatibility score is the % of the current user's interests that are shared with the followee and rounded to a whole number
    return followees.map(({ followee }) => {
      const sharedInterests = followee.userInterests
        .filter(({ interestId }) => userInterestIds.has(interestId))
        .map(({ interest }) => interest.interestString);

      const compatibility =
        userInterestIds.size === 0
          ? 0
          : Math.round((sharedInterests.length / userInterestIds.size) * 100);

      const name =
        [followee.profile?.firstName, followee.profile?.lastName]
          .filter(Boolean)
          .join(" ") || followee.username;

      return {
        id: followee.id,
        username: followee.username,
        name,
        sharedInterests,
        compatibility,
      };
    });
  }),
});
