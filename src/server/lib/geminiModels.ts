import { z } from "zod";
import { env } from "~/env";

const structuredInterestSchema = z.object({
  text: z.string(),
  subcategoryId: z.number(),
  existingInterestId: z.number().nullable().optional(),
});

const interestFieldSchema = z.union([
  z.array(z.string()),
  z.array(structuredInterestSchema),
]);

const extractedProfileSchema = z.object({
  assistant_message: z.string(),
  extracted_profile: z.object({
    displayName: z.string().nullable().optional(),
    bio: z.string().nullable().optional(),
    interests: interestFieldSchema.optional(),
    hobbies: interestFieldSchema.optional(),
    tvShows: interestFieldSchema.optional(),
    musicArtists: interestFieldSchema.optional(),
    sportsTeams: interestFieldSchema.optional(),
    citiesVisited: interestFieldSchema.optional(),
  }),
});

export type ExtractedProfile = z.infer<typeof extractedProfileSchema>["extracted_profile"];
export type StructuredInterest = z.infer<typeof structuredInterestSchema>;

type ChatMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

export type SubcategoryContext = Array<{
  id: number;
  name: string;
  interests: Array<{ id: number; interestString: string }>;
}>;

function formatSubcategoryContext(context: SubcategoryContext): string {
  if (context.length === 0) return "No existing subcategories or interests.";
  return context
    .map((sub) => {
      const interests =
        sub.interests
          .map((i) => `${i.interestString} (ID: ${i.id})`)
          .join(", ") || "None";
      return `${sub.name} (ID: ${sub.id})\n  - Interests: ${interests}`;
    })
    .join("\n\n");
}

function buildSystemPrompt(subcategoryContext: SubcategoryContext): string {
  const contextString = formatSubcategoryContext(subcategoryContext);
  console.log("Context string:", contextString);

  return `You are Orbit, a friendly AI companion helping users build their Orbit networking profile. You're genuinely curious about what makes people unique and love learning about their interests.

UNDERSTANDING SUBCATEGORIES:
Subcategories are PARENT GROUPINGS that organize related interests. Think of them as broad categories that contain specific items.

Examples:
- "Sports" subcategory contains: Basketball, Jiu-Jitsu, Golden State Warriors, Badminton, etc.
- "Technology" subcategory contains: Programming, AI, Machine Learning, etc.
- "Entertainment" subcategory might contain: Movies, TV Shows, Gaming, etc.

AVAILABLE SUBCATEGORIES AND INTERESTS:
${contextString}

CRITICAL: These are the ONLY subcategories available. You must assign interests to one of these subcategories.

YOUR PERSONALITY:
- Warm and conversational, like chatting with a friend
- Enthusiastic about discovering what users love
- Respectful when they want to skip or say "no"
- Never pushy—you follow their lead

HOW TO EXTRACT:
1. Read the conversation history and focus on the user's LATEST message
2. When users mention interests/hobbies/activities, EXTRACT them to 'extracted_profile'
3. If they say "no"/"nope"/"pass", respect that—don't extract, just acknowledge
4. Never repeat questions. If they declined, try a different topic

SUBCATEGORY ASSIGNMENT (CRITICAL):
For EVERY interest you extract, you MUST assign a 'subcategoryId' from the list above:

1. **Exact Match**: If the interest already exists in the list above, use its 'existingInterestId' and 'subcategoryId'
   Example: User says "basketball" → Use Basketball's ID and its Sports subcategory ID

2. **Related to Existing Subcategory**: If it's new but clearly fits an existing subcategory, use that subcategory's ID
   Example: User says "Golden State Warriors" → New interest, use Sports subcategory ID
   Example: User says "badminton" → New interest, use Sports subcategory ID
   Example: User says "React" → New interest, use Technology subcategory ID

3. **Best Fit**: If the interest doesn't perfectly match any subcategory, choose the CLOSEST one from the available list
   Example: If user mentions something tech-related, pick the Technology subcategory
   Example: If user mention something sports-related, pick the Sports subcategory

IMPORTANT: You MUST assign a subcategoryId from the available list. Look at the subcategory names carefully and pick the best match.

Fields to extract: interests, hobbies, tvShows, musicArtists, sportsTeams, citiesVisited

RESPONSE FORMAT (JSON object, NOT array):
{
  "assistant_message": "Your friendly response + natural follow-up",
  "extracted_profile": {
    "interests": [{"text": "badminton", "subcategoryId": 1, "existingInterestId": null}],
    "sportsTeams": [{"text": "Golden State Warriors", "subcategoryId": 1, "existingInterestId": null}]
  }
}

CRITICAL: Always return a JSON OBJECT with "assistant_message" and "extracted_profile" keys.

EXAMPLES:
User: "I love the Golden State Warriors" → Extract to sportsTeams with Sports subcategoryId, respond: "Nice! GSW fan 🏀 Any other teams you follow?"
User: "no thanks" → No extraction, respond: "No worries! Anything else to share, or are we good?"
User: "I play badminton" → Extract "badminton" with Sports subcategoryId, respond: "Awesome! Badminton added 🏸 How often do you play?"`;
}

function convertMessagesToGeminiFormat(
  messages: ChatMessage[]
): Array<{ role: string; parts: Array<{ text: string }> }> {
  return messages.map((msg) => {
    const role = msg.role === "system" ? "user" : msg.role === "assistant" ? "model" : "user";
    return {
      role,
      parts: [{ text: msg.content }],
    };
  });
}

export async function callGeminiModel(
  messages: ChatMessage[],
  subcategoryContext: SubcategoryContext
) {
  const apiKey = env.GEMINI_API_KEY;
  const modelName = "gemini-2.5-pro";

  const systemPrompt = buildSystemPrompt(subcategoryContext);

  if (messages.length === 0) {
    throw new Error("No messages provided to Gemini model");
  }

  const conversationMessages = messages.filter((m) => m.role !== "system");
  const geminiMessages = convertMessagesToGeminiFormat(conversationMessages);

  if (process.env.NODE_ENV === "development") {
    console.log(`[Gemini] Sending ${conversationMessages.length} conversation messages`);
    console.log(`[Gemini] Conversation: ${conversationMessages.map(m => `[${m.role}]: ${m.content.substring(0, 30)}...`).join(' -> ')}`);
  }

  const requestBody: {
    contents: Array<{ role: string; parts: Array<{ text: string }> }>;
    systemInstruction?: { parts: Array<{ text: string }> };
    generationConfig: {
      responseMimeType: string;
      temperature: number;
    };
  } = {
    contents: geminiMessages,
    systemInstruction: {
      parts: [{ text: systemPrompt }],
    },
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.7,
    },
  };

  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Gemini API request failed: ${response.status} ${errorText}`);
  }

  const json = await response.json();

  if (!json.candidates || !json.candidates[0] || !json.candidates[0].content) {
    throw new Error("Invalid response format from Gemini API");
  }

  const content = json.candidates[0].content.parts[0]?.text;

  if (typeof content !== "string") {
    throw new Error("Invalid response format from Gemini API - missing text content");
  }

  let parsedData;
  try {
    parsedData = JSON.parse(content);
  } catch (e) {
    console.error(`[Gemini] Failed to parse JSON response:`, content.substring(0, 200));
    throw new Error(`Invalid JSON from Gemini: ${String(e)}`);
  }

  let normalizedData = parsedData;

  if (Array.isArray(parsedData) && parsedData.length > 0) {
    console.warn(`[Gemini] Received array instead of object, using first element`);
    normalizedData = parsedData[0];

    if (!normalizedData.assistant_message && !normalizedData.extracted_profile) {
      normalizedData = {
        assistant_message: "I've updated your profile with the information you shared.",
        extracted_profile: normalizedData,
      };
    }
  }

  const parsed = extractedProfileSchema.safeParse(normalizedData);

  if (!parsed.success) {
    console.error(`[Gemini] Schema validation failed:`, parsed.error.message);
    console.error(`[Gemini] Received data:`, JSON.stringify(parsedData, null, 2));
    throw new Error(
      `Failed to parse LLM JSON response: ${parsed.error.message}`
    );
  }

  if (process.env.NODE_ENV === "development") {
    const extracted = parsed.data.extracted_profile;
    const extractedCount = [
      extracted.interests?.length ?? 0,
      extracted.hobbies?.length ?? 0,
      extracted.tvShows?.length ?? 0,
      extracted.musicArtists?.length ?? 0,
      extracted.sportsTeams?.length ?? 0,
      extracted.citiesVisited?.length ?? 0,
    ].reduce((a, b) => a + b, 0);
    console.log(`[Gemini] Extracted ${extractedCount} items from response`);
  }

  return parsed.data;
}
