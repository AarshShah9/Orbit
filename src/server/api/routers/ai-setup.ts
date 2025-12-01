import { z } from "zod";
import { TRPCError } from "@trpc/server";
import { currentUser } from "@clerk/nextjs/server";
import { createTRPCRouter, protectedProcedure } from "~/server/api/trpc";
import {
  callGeminiModel,
  type ExtractedProfile,
  type SubcategoryContext,
} from "~/server/lib/geminiModels";

const chatMessageSchema = z.object({
  role: z.enum(["user", "assistant", "system"]),
  content: z.string(),
});

async function getOrCreateUser(
  db: import("@prisma/client").PrismaClient,
  clerkId: string
) {
  let user = await db.user.findUnique({
    where: { clerkId },
  });

  if (!user) {
    const clerkUser = await currentUser();
    if (!clerkUser) {
      throw new TRPCError({
        code: "UNAUTHORIZED",
        message: "User not found in Clerk",
      });
    }

    user = await db.user.create({
      data: {
        clerkId: clerkUser.id,
        username: clerkUser.username ?? `user_${clerkUser.id.slice(0, 8)}`,
        email: clerkUser.emailAddresses[0]?.emailAddress ?? "",
      },
    });
  }

  return user;
}

async function fetchSubcategoryContext(
  db: import("@prisma/client").PrismaClient
): Promise<SubcategoryContext> {
  const subcategories = await db.subcategory.findMany({
    include: {
      interests: {
        select: { id: true, interestString: true },
      },
    },
    orderBy: { name: "asc" },
  });

  return subcategories.map((sub) => ({
    id: sub.id,
    name: sub.name,
    interests: sub.interests,
  }));
}

type StructuredInterest = {
  text: string;
  subcategoryId: number;
  existingInterestId?: number | null;
};

function isStructuredInterest(
  value: unknown
): value is StructuredInterest {
  return (
    typeof value === "object" &&
    value !== null &&
    "text" in value &&
    "subcategoryId" in value
  );
}

async function processStructuredInterests(
  db: import("@prisma/client").PrismaClient,
  userId: number,
  structuredInterests: Array<StructuredInterest | string>,
  subcategoryContext: SubcategoryContext
): Promise<void> {
  if (structuredInterests.length === 0) return;

  const allSubcategoriesMap = new Map(
    subcategoryContext.map((s) => [s.id, s])
  );
  const allInterestsMap = new Map<
    string,
    { id: number; subcategoryId: number }
  >();
  subcategoryContext.forEach((sub) => {
    sub.interests.forEach((interest) => {
      allInterestsMap.set(interest.interestString.toLowerCase(), {
        id: interest.id,
        subcategoryId: sub.id,
      });
    });
  });

  const interestIdsToLink: number[] = [];
  const interestsToCreate: Array<{
    subcategoryId: number;
    interestString: string;
  }> = [];

  for (const item of structuredInterests) {
    let text: string;
    let subcategoryId: number | null = null;
    let existingInterestId: number | null | undefined = null;

    if (typeof item === "string") {
      text = item;
      const found = allInterestsMap.get(text.toLowerCase());
      if (found) {
        interestIdsToLink.push(found.id);
        continue;
      } else {
        const aiGenerated = subcategoryContext.find(
          (s) => s.name === "AI Generated"
        );
        subcategoryId =
          aiGenerated?.id ??
          (await db.subcategory.upsert({
            where: { name: "AI Generated" },
            update: {},
            create: { name: "AI Generated" },
          })).id;
      }
    } else if (isStructuredInterest(item)) {
      text = item.text;
      existingInterestId = item.existingInterestId;
      subcategoryId = item.subcategoryId;
    } else {
      continue;
    }

    let finalInterestId: number | null = null;
    let finalSubcategoryId: number | null = null;

    if (existingInterestId !== null && existingInterestId !== undefined) {
      const existing = allInterestsMap.get(text.toLowerCase());
      if (existing && existing.id === existingInterestId) {
        finalInterestId = existing.id;
        finalSubcategoryId = existing.subcategoryId;
      } else {
        const foundByText = allInterestsMap.get(text.toLowerCase());
        if (foundByText) {
          finalInterestId = foundByText.id;
          finalSubcategoryId = foundByText.subcategoryId;
        }
      }
    } else {
      if (subcategoryId && allSubcategoriesMap.has(subcategoryId)) {
        finalSubcategoryId = subcategoryId;
      } else {
        const foundByText = allInterestsMap.get(text.toLowerCase());
        if (foundByText) {
          finalInterestId = foundByText.id;
          finalSubcategoryId = foundByText.subcategoryId;
        } else {
          const aiGeneratedSubcategory = subcategoryContext.find(
            (s) => s.name === "AI Generated"
          );
          finalSubcategoryId =
            aiGeneratedSubcategory?.id ??
            (await db.subcategory.upsert({
              where: { name: "AI Generated" },
              update: {},
              create: { name: "AI Generated" },
            })).id;
        }
      }
    }

    if (finalInterestId) {
      interestIdsToLink.push(finalInterestId);
    } else if (finalSubcategoryId) {
      interestsToCreate.push({
        subcategoryId: finalSubcategoryId,
        interestString: text,
      });
    }
  }

  if (interestsToCreate.length > 0) {
    const created = await db.interest.createManyAndReturn({
      data: interestsToCreate,
    });
    interestIdsToLink.push(...created.map((i) => i.id));
  }

  if (interestIdsToLink.length > 0) {
    const existingUserInterests = await (db as any).userInterest.findMany({
      where: {
        userId,
        interestId: { in: interestIdsToLink },
      },
    });
    const existingPairs = new Set(
      existingUserInterests.map((ui: { interestId: number }) => ui.interestId)
    );
    const toLink = interestIdsToLink.filter(
      (id) => !existingPairs.has(id)
    );

    if (toLink.length > 0) {
      await (db as any).userInterest.createMany({
        data: toLink.map((interestId) => ({ userId, interestId })),
      });
    }
  }
}

async function syncExtractedProfile(
  db: import("@prisma/client").PrismaClient,
  userId: number,
  profile: ExtractedProfile,
  subcategoryContext: SubcategoryContext
): Promise<void> {
  if (profile.interests) {
    await processStructuredInterests(
      db,
      userId,
      profile.interests,
      subcategoryContext
    );
  }

  if (profile.hobbies) {
    await processStructuredInterests(
      db,
      userId,
      profile.hobbies,
      subcategoryContext
    );
  }

  if (profile.tvShows) {
    await processStructuredInterests(
      db,
      userId,
      profile.tvShows,
      subcategoryContext
    );
  }

  if (profile.musicArtists) {
    await processStructuredInterests(
      db,
      userId,
      profile.musicArtists,
      subcategoryContext
    );
  }

  if (profile.sportsTeams) {
    await processStructuredInterests(
      db,
      userId,
      profile.sportsTeams,
      subcategoryContext
    );
  }

  if (profile.citiesVisited) {
    await processStructuredInterests(
      db,
      userId,
      profile.citiesVisited,
      subcategoryContext
    );
  }

  if (profile.bio || profile.displayName) {
    const user = await db.user.findUnique({ where: { id: userId } });
    if (user) {
      const displayName = profile.displayName ?? null;
      const nameParts = displayName ? displayName.split(" ") : [];
      await db.profile.upsert({
        where: { userId },
        update: {
          bio: profile.bio ?? null,
          firstName: nameParts[0] ?? null,
          lastName: nameParts.slice(1).join(" ") || null,
        },
        create: {
          userId,
          bio: profile.bio ?? null,
          firstName: nameParts[0] ?? null,
          lastName: nameParts.slice(1).join(" ") || null,
        },
      });
    }
  }
}

export const aiSetupRouter = createTRPCRouter({
  getHistory: protectedProcedure.query(async ({ ctx }) => {
    const user = await getOrCreateUser(ctx.db, ctx.userId);
    const messages = await (ctx.db as any).aiMessage.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
      select: {
        id: true,
        role: true,
        content: true,
        createdAt: true,
      },
    });

    return messages.map((m: { role: string; content: string }) => ({
      role: m.role as "user" | "assistant" | "system",
      content: m.content,
    }));
  }),

  chat: protectedProcedure
    .input(
      z.object({
        messageHistory: z.array(chatMessageSchema),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await getOrCreateUser(ctx.db, ctx.userId);

      const lastMessage = input.messageHistory[input.messageHistory.length - 1];
      if (lastMessage?.role === "user") {
        await (ctx.db as any).aiMessage.create({
          data: {
            userId: user.id,
            role: "user",
            content: lastMessage.content,
          },
        });
      }

      const subcategoryContext = await fetchSubcategoryContext(ctx.db);

      const filteredHistory = input.messageHistory.filter((m) => m.role !== "system");
      
      const recentMessages = filteredHistory.slice(-12);
      
      const llmMessages = recentMessages.map((m) => ({
        role: m.role as "user" | "assistant",
        content: m.content,
      }));

      const result = await callGeminiModel(llmMessages, subcategoryContext);

      await (ctx.db as any).aiMessage.create({
        data: {
          userId: user.id,
          role: "assistant",
          content: result.assistant_message,
        },
      });

      await syncExtractedProfile(
        ctx.db,
        user.id,
        result.extracted_profile,
        subcategoryContext
      );

      return { assistantMessage: result.assistant_message };
    }),

  processVoice: protectedProcedure
    .input(
      z.object({
        transcript: z.string(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await getOrCreateUser(ctx.db, ctx.userId);

      await (ctx.db as any).aiMessage.create({
        data: {
          userId: user.id,
          role: "user",
          content: input.transcript,
        },
      });

      const subcategoryContext = await fetchSubcategoryContext(ctx.db);

      const messages = [
        { role: "user" as const, content: input.transcript },
      ];

      const result = await callGeminiModel(messages, subcategoryContext);

      await (ctx.db as any).aiMessage.create({
        data: {
          userId: user.id,
          role: "assistant",
          content: result.assistant_message,
        },
      });

      await syncExtractedProfile(
        ctx.db,
        user.id,
        result.extracted_profile,
        subcategoryContext
      );

      return { assistantMessage: result.assistant_message };
    }),

  import: protectedProcedure
    .input(
      z.object({
        interests: z.array(z.string()).optional(),
        hobbies: z.array(z.string()).optional(),
        tvShows: z.array(z.string()).optional(),
        musicArtists: z.array(z.string()).optional(),
        sportsTeams: z.array(z.string()).optional(),
        citiesVisited: z.array(z.string()).optional(),
      })
    )
    .mutation(async ({ ctx, input }) => {
      const user = await getOrCreateUser(ctx.db, ctx.userId);

      const summary: ExtractedProfile = {
        displayName: undefined,
        bio: undefined,
        interests: input.interests?.map((text) => ({
          text,
          subcategoryId: 0,
          existingInterestId: null,
        })) ?? [],
        hobbies: input.hobbies?.map((text) => ({
          text,
          subcategoryId: 0,
          existingInterestId: null,
        })) ?? [],
        tvShows: input.tvShows ?? [],
        musicArtists: input.musicArtists ?? [],
        sportsTeams: input.sportsTeams ?? [],
        citiesVisited: input.citiesVisited ?? [],
      };

      const subcategoryContext = await fetchSubcategoryContext(ctx.db);
      await syncExtractedProfile(
        ctx.db,
        user.id,
        summary,
        subcategoryContext
      );

      return {
        importedCounts: {
          interests: summary.interests?.length ?? 0,
          hobbies: summary.hobbies?.length ?? 0,
          tvShows: summary.tvShows?.length ?? 0,
          musicArtists: summary.musicArtists?.length ?? 0,
          sportsTeams: summary.sportsTeams?.length ?? 0,
          citiesVisited: summary.citiesVisited?.length ?? 0,
        },
      };
    }),
});

