import { GoogleGenAI } from "@google/genai";

// Initialize Gemini API
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateAppIcon = async (siteName: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            text: `Create a simple, bold, minimalist, high-contrast, black and white vector-style icon for the website or app "${siteName}". 
            Style: Neo-Brutalist, flat design, thick lines, no gradients, white background, black foreground.
            Do not include text, just the logomark.`
          },
        ],
      },
      config: {
        imageConfig: {
            aspectRatio: "1:1",
        }
      },
    });

    // Iterate through parts to find the image
    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData && part.inlineData.data) {
          const base64Data = part.inlineData.data;
          const mimeType = part.inlineData.mimeType || 'image/png';
          return `data:${mimeType};base64,${base64Data}`;
        }
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating icon:", error);
    return null;
  }
};

export const parseVoiceCredential = async (audioBase64: string, mimeType: string): Promise<{siteName: string, username: string, password: string} | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: audioBase64
            }
          },
          {
            text: `Listen to this audio command. The user is dictating credential details to store in a password manager.
            Extract the following fields:
            - siteName (e.g. "Netflix", "Google")
            - username (email or username)
            - password
            
            Return ONLY a valid JSON object with these three keys. If a field is not mentioned, use an empty string.
            Example input: "Save my facebook password it is john doe at gmail dot com and password is secret one two three"
            Example output: {"siteName": "Facebook", "username": "johndoe@gmail.com", "password": "secret123"}`
          }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    if (response.text) {
      return JSON.parse(response.text);
    }
    return null;
  } catch (error) {
    console.error("Error parsing voice credential:", error);
    return null;
  }
};