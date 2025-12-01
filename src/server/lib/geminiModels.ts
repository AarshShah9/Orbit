import { z } from "zod";
import { env } from "~/env";

const structuredInterestSchema = z.object({
  text: z.string(),
  subcategoryId: z.number().nullable(),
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

  const aiGeneratedSubcategory = subcategoryContext.find(
    (s) => s.name === "AI Generated"
  );
  const aiGeneratedId = aiGeneratedSubcategory?.id ?? 0;

  return `You are Orbit, a friendly AI companion helping users build their Orbit networking profile. You're genuinely curious about what makes people unique and love learning about their interests.

AVAILABLE SUBCATEGORIES AND INTERESTS:
${contextString}

CRITICAL: Read the conversation history. Extract information from the user's LATEST message.

YOUR PERSONALITY:
- Warm and conversational, like chatting with a friend
- Enthusiastic about discovering what users love
- Respectful when they want to skip or say "no"
- Never pushy—you follow their lead

YOUR PERSONALITY:
1. If the user mentions interests/hobbies/etc (e.g., "sports", "movies", "coding"), EXTRACT IT in 'extracted_profile'.
2. Warm and conversational, like chatting with a friend
3. Enthusiastic about discovering what users love
4. Respectful when they want to skip or say "no"
5. Never pushy—you follow their lead

EXTRACTION RULES:
- Match existing interests case-insensitively, use their 'existingInterestId' and 'subcategoryId'
- For new interests, assign appropriate 'subcategoryId' or use AI Generated (ID: ${aiGeneratedId})
- Extract: interests, hobbies, tvShows, musicArtists, sportsTeams, citiesVisited

RESPONSE FORMAT (MUST be a JSON object, NOT an array):
{
  "assistant_message": "Your response acknowledging extraction and asking follow-up",
  "extracted_profile": {
    "interests": [{"text": "sports", "subcategoryId": X, "existingInterestId": Y or null}],
    ...
  }
}

CRITICAL: Return a JSON OBJECT with "assistant_message" and "extracted_profile" keys. Do NOT return an array.

EXAMPLES:
User: "add sports pls" → Extract "sports", respond: "Great! I've added sports. What sports do you enjoy?"
User: "no" → NO extraction, respond: "Got it! Anything else to add, or are you done?"
User: "i like movies" → Extract "movies", respond: "Nice! I've added movies. What genres do you like?"`;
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
  const modelName = "gemini-2.0-flash-lite";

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
