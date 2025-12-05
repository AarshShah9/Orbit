import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import {
  chatWithGemini,
  type ConversationMessage,
  type ExtractedInterest,
} from "~/server/gemini";
import { generateTtsWithMurf } from "~/server/lib/murf";

const sendMessageSchema = z.object({
  message: z.string().min(1).max(2000),
});

const importInterestSchema = z.object({
  subcategory: z.string().min(1).max(100),
  interest: z.string().min(1).max(255),
});

const importInterestsSchema = z.object({
  interests: z.array(importInterestSchema).min(1).max(500),
});

export interface AddedInterest {
  interestId: number;
  interestName: string;
  subcategoryName: string;
  isNew: boolean;
}

export const aiSetupRouter = createTRPCRouter({
  /**
   * Get chat history for the current user
   */
  getMessages: protectedProcedure.query(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
      select: {
        id: true,
        aiMessages: {
          orderBy: { createdAt: "asc" },
          select: {
            id: true,
            type: true,
            content: true,
            createdAt: true,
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

    return user.aiMessages;
  }),

  /**
   * Send a message to the AI and get a response
   * Also processes any extracted interests
   */
  sendMessage: protectedProcedure
    .input(sendMessageSchema)
    .mutation(async ({ ctx, input }) => {
      // Get current user
      const user = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
        include: {
          aiMessages: {
            orderBy: { createdAt: "asc" },
            take: 20, // Last 20 messages for context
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
        },
      });

      if (!user) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "User not found",
        });
      }

      // Save user message to database
      await ctx.db.aiMessage.create({
        data: {
          userId: user.id,
          type: "USER",
          content: input.message,
        },
      });

      // Build conversation history for Gemini
      const conversationHistory: ConversationMessage[] = user.aiMessages.map(
        (msg) => ({
          role: msg.type === "USER" ? "user" : "ai",
          content: msg.content,
        })
      );

      // Get existing subcategories
      const subcategories = await ctx.db.subcategory.findMany({
        select: { name: true },
      });
      const existingSubcategories = subcategories.map((s) => s.name);

      // Get user's current interests
      const userCurrentInterests = user.userInterests.map(
        (ui) => ui.interest.interestString
      );

      // Call Gemini
      const geminiResponse = await chatWithGemini(
        input.message,
        conversationHistory,
        existingSubcategories,
        userCurrentInterests
      );

      // Process extracted interests
      const addedInterests: AddedInterest[] = [];

      for (const extracted of geminiResponse.extractedInterests) {
        const result = await processInterest(
          ctx.db,
          user.id,
          extracted,
          userCurrentInterests
        );
        if (result) {
          addedInterests.push(result);
        }
      }

      // Save AI response to database
      const aiMessage = await ctx.db.aiMessage.create({
        data: {
          userId: user.id,
          type: "AI",
          content: geminiResponse.reply,
        },
      });

      let audioSrc: string | null = null;
      try {
        audioSrc = await generateTtsWithMurf(geminiResponse.reply);
      } catch (error) {
        // Ignore
      }

      return {
        reply: geminiResponse.reply,
        messageId: aiMessage.id,
        addedInterests,
        audioSrc,
      };
    }),

  /**
   * Clear chat history for the current user
   */
  clearHistory: protectedProcedure.mutation(async ({ ctx }) => {
    const user = await ctx.db.user.findUnique({
      where: { clerkId: ctx.userId },
    });

    if (!user) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "User not found",
      });
    }

    await ctx.db.aiMessage.deleteMany({
      where: { userId: user.id },
    });

    return { success: true };
  }),

  /**
   * Import interests from CSV data
   * Accepts array of {subcategory, interest} objects
   * Duplicates are silently skipped
   */
  importInterests: protectedProcedure
    .input(importInterestsSchema)
    .mutation(async ({ ctx, input }) => {
      const user = await ctx.db.user.findUnique({
        where: { clerkId: ctx.userId },
        include: {
          userInterests: {
            include: {
              interest: true,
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

      // Get user's current interests
      const userCurrentInterests = user.userInterests.map(
        (ui) => ui.interest.interestString
      );

      const addedInterests: AddedInterest[] = [];

      for (const item of input.interests) {
        const result = await processInterest(
          ctx.db,
          user.id,
          {
            interestName: item.interest,
            subcategoryName: item.subcategory,
          },
          userCurrentInterests
        );
        if (result) {
          addedInterests.push(result);
          // Update the list to prevent duplicates within the same import
          userCurrentInterests.push(result.interestName);
        }
      }

      return {
        addedCount: addedInterests.length,
        totalProcessed: input.interests.length,
        addedInterests,
      };
    }),
});

/**
 * Process a single extracted interest
 * Creates subcategory/interest if needed and links to user
 */
async function processInterest(
  db: typeof import("~/server/db").db,
  userId: number,
  extracted: ExtractedInterest,
  existingUserInterests: string[]
): Promise<AddedInterest | null> {
  const interestName = extracted.interestName.trim();
  const subcategoryName = extracted.subcategoryName.trim();

  if (!interestName || !subcategoryName) {
    return null;
  }

  // Check if user already has this interest (case-insensitive)
  const alreadyHas = existingUserInterests.some(
    (i) => i.toLowerCase() === interestName.toLowerCase()
  );
  if (alreadyHas) {
    return null;
  }

  // Find or create subcategory (case-insensitive)
  let subcategory = await db.subcategory.findFirst({
    where: {
      name: {
        equals: subcategoryName,
        mode: "insensitive",
      },
    },
  });

  const isNewSubcategory = !subcategory;
  if (!subcategory) {
    subcategory = await db.subcategory.create({
      data: { name: subcategoryName },
    });
  }

  // Find or create interest under this subcategory (case-insensitive)
  let interest = await db.interest.findFirst({
    where: {
      subcategoryId: subcategory.id,
      interestString: {
        equals: interestName,
        mode: "insensitive",
      },
    },
  });

  const isNewInterest = !interest;
  if (!interest) {
    interest = await db.interest.create({
      data: {
        subcategoryId: subcategory.id,
        interestString: interestName,
      },
    });
  }

  // Check if user already has this interest (by ID this time)
  const existingUserInterest = await db.userInterest.findUnique({
    where: {
      userId_interestId: {
        userId: userId,
        interestId: interest.id,
      },
    },
  });

  if (existingUserInterest) {
    return null;
  }

  // Link interest to user
  await db.userInterest.create({
    data: {
      userId: userId,
      interestId: interest.id,
    },
  });

  return {
    interestId: interest.id,
    interestName: interest.interestString,
    subcategoryName: subcategory.name,
    isNew: isNewInterest || isNewSubcategory,
  };
}

