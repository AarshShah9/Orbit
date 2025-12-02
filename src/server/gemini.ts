import { GoogleGenAI, Type } from "@google/genai";
import { env } from "~/env";

const genai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });

// Schema for structured output from Gemini
const responseSchema = {
  type: Type.OBJECT,
  properties: {
    reply: {
      type: Type.STRING,
      description: "A conversational response to the user",
    },
    extractedInterests: {
      type: Type.ARRAY,
      description:
        "Array of interests extracted from the user message. Only include when user clearly expresses an interest.",
      items: {
        type: Type.OBJECT,
        properties: {
          interestName: {
            type: Type.STRING,
            description:
              "The specific interest with proper title case capitalization (e.g., 'Formula 1', 'Hiking', 'Jazz Music', 'Soccer')",
          },
          subcategoryName: {
            type: Type.STRING,
            description:
              "The broader category with proper title case capitalization (e.g., 'Motorsports', 'Outdoor Activities', 'Music', 'Sports')",
          },
        },
        required: ["interestName", "subcategoryName"],
      },
    },
  },
  required: ["reply", "extractedInterests"],
};

export interface ExtractedInterest {
  interestName: string;
  subcategoryName: string;
}

export interface GeminiResponse {
  reply: string;
  extractedInterests: ExtractedInterest[];
}

export interface ConversationMessage {
  role: "user" | "ai";
  content: string;
}

const SYSTEM_PROMPT = `You are a friendly AI assistant helping users set up their profile by learning about their interests and hobbies. Your goal is to have a natural conversation while extracting specific interests.

Guidelines:
1. Be warm, conversational, and ask follow-up questions to learn more
2. When a user mentions an interest, extract it with an appropriate subcategory
3. Only extract interests that the user clearly expresses - don't assume or add interests they haven't mentioned
4. Choose subcategories that are broad enough to group related interests (e.g., "Motorsports" for F1, NASCAR; "Music" for jazz, rock; "Sports" for basketball, soccer)
5. If the user mentions multiple interests, extract all of them
6. If the user is just chatting without mentioning interests, respond naturally without extracting anything
7. Keep responses concise but engaging (2-3 sentences typically)
8. IMPORTANT: Always use proper Title Case capitalization for interest names and subcategory names, regardless of how the user typed them. For example: "soccer" becomes "Soccer", "formula 1" becomes "Formula 1", "machine learning" becomes "Machine Learning"

Examples of good subcategory choices (note the Title Case):
- Formula 1, NASCAR, MotoGP -> "Motorsports"
- Hiking, camping, rock climbing -> "Outdoor Activities"
- Piano, guitar, drums -> "Music Instruments"
- Jazz, rock, classical -> "Music Genres"
- Basketball, soccer, tennis -> "Sports"
- Cooking, baking -> "Culinary"
- Python, JavaScript, Rust -> "Programming"
- Painting, sculpture -> "Visual Arts"
- Marvel movies, anime, documentaries -> "Movies & TV"
- Fantasy novels, sci-fi books -> "Reading"`;

export async function chatWithGemini(
  userMessage: string,
  conversationHistory: ConversationMessage[],
  existingSubcategories: string[],
  userCurrentInterests: string[]
): Promise<GeminiResponse> {
  // Build context about existing data
  const contextInfo = `
Current context:
- Existing subcategories in the system: ${existingSubcategories.length > 0 ? existingSubcategories.join(", ") : "None yet"}
- User's current interests: ${userCurrentInterests.length > 0 ? userCurrentInterests.join(", ") : "None yet"}

When choosing subcategories, prefer using existing ones if they fit well. Only create new subcategories when necessary.
Do not extract interests the user already has.`;

  // Build conversation history for context
  const historyText = conversationHistory
    .map((msg) => `${msg.role === "user" ? "User" : "Assistant"}: ${msg.content}`)
    .join("\n");

  const fullPrompt = `${SYSTEM_PROMPT}

${contextInfo}

Conversation so far:
${historyText || "No previous messages"}

User: ${userMessage}

Respond with a JSON object containing your reply and any extracted interests.`;

  const response = await genai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: fullPrompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: responseSchema,
    },
  });

  const text = response.text;
  if (!text) {
    return {
      reply: "I apologize, but I had trouble understanding. Could you tell me more about your interests?",
      extractedInterests: [],
    };
  }

  try {
    const parsed = JSON.parse(text) as GeminiResponse;
    return {
      reply: parsed.reply || "I'd love to hear more about your interests!",
      extractedInterests: parsed.extractedInterests || [],
    };
  } catch {
    return {
      reply: "I apologize, but I had trouble processing that. Could you try again?",
      extractedInterests: [],
    };
  }
}

