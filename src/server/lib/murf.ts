import { env } from "~/env";

export async function generateTtsWithMurf(
  text: string
): Promise<string | null> {
  if (!text.trim()) {
    return null;
  }

  const apiKey = env.MURF_API_KEY;
  if (!apiKey) {
    return null;
  }

  try {
    const requestBody = {
      text: text.trim(),
      voiceId: "en-US-natalie",
      format: "MP3",
      sampleRate: 24000,
    };

    const response = await fetch("https://api.murf.ai/v1/speech/stream", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get("content-type");

    if (contentType?.includes("application/json")) {
      const data = await response.json();

      if (data.audioFile && typeof data.audioFile === "string") {
        return data.audioFile;
      }

      if (data.audio && typeof data.audio === "string") {
        return `data:audio/mpeg;base64,${data.audio}`;
      }

      return null;
    } else {
      const arrayBuffer = await response.arrayBuffer();
      const base64 = Buffer.from(arrayBuffer).toString("base64");
      if (base64.length > 0) {
        return `data:audio/mpeg;base64,${base64}`;
      }
      return null;
    }
  } catch (error) {
    return null;
  }
}

