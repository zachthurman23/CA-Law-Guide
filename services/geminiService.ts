import { GoogleGenAI, Modality, Type } from "@google/genai";
import type { PenalCodeResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

// FIX: Replaced googleSearch tool with responseSchema to ensure valid JSON output, which is more robust and aligns with best practices for structured data.
export const lookupPenalCode = async (query: string): Promise<PenalCodeResult[]> => {
  try {
    const model = 'gemini-2.5-flash';
    const result = await ai.models.generateContent({
        model: model,
        contents: `You are an expert legal assistant for California Law Enforcement. Your information must be up-to-date and accurate. Based on the following query, identify relevant California Penal Code(s), including code, title, description, elements of the crime, and booking status. Query: ${query}`,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    code: { type: Type.STRING, description: 'e.g., "PC 459"' },
                    title: { type: Type.STRING },
                    description: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'concise bullet points summarizing the law' },
                    elements: { type: Type.ARRAY, items: { type: Type.STRING }, description: 'specific legal elements of the crime' },
                    bookingStatus: { type: Type.STRING, description: 'if the offense is bookable into jail or a cite-and-release, with conditions' },
                  },
                  required: ['code', 'title', 'description', 'elements', 'bookingStatus']
                }
            }
        },
    });

    const text = result.text.trim();
    // With responseSchema, the output is guaranteed to be a JSON string.
    const parsedResults: PenalCodeResult[] = JSON.parse(text);

    return parsedResults;
  } catch (error) {
    console.error("Error looking up penal code:", error);
    if (error instanceof SyntaxError) {
      throw new Error("Failed to parse the response from the AI. The format might be incorrect.");
    }
    throw new Error("An error occurred while fetching penal code information.");
  }
};

export const generateReportSynopsis = async (details: string): Promise<string> => {
    try {
        const model = 'gemini-2.5-pro';
        const result = await ai.models.generateContent({
            model: model,
            contents: `You are an AI assistant for a California law enforcement officer. Your task is to write a clear, concise, and professional police report synopsis based on the provided notes. The synopsis should be written in the third person, past tense, and maintain an objective and formal tone. It should follow a logical narrative structure: introduction (date, time, location, type of incident), body (chronological account of events, actions taken, evidence collected), and conclusion (disposition of subjects, current status of the investigation). Do not add any personal opinions or embellishments. Here are the officer's notes: ${details}`,
        });
        return result.text;
    } catch (error) {
        console.error("Error generating report synopsis:", error);
        throw new Error("An error occurred while generating the report synopsis.");
    }
};

export const translateText = async (text: string, targetLanguage: string): Promise<string> => {
    try {
        const model = 'gemini-2.5-flash';
        const result = await ai.models.generateContent({
            model: model,
            contents: `Translate the following English text to ${targetLanguage}. Only return the translated text, with no additional explanation or quotation marks: "${text}"`,
        });
        return result.text.trim();
    } catch (error) {
        console.error("Error translating text:", error);
        throw new Error(`An error occurred while translating to ${targetLanguage}.`);
    }
};

export const generateSpeech = async (text: string): Promise<string> => {
    try {
        const model = "gemini-2.5-flash-preview-tts";
        const result = await ai.models.generateContent({
            model: model,
            contents: [{ parts: [{ text: text }] }],
            config: {
                responseModalities: [Modality.AUDIO],
                speechConfig: {
                    voiceConfig: {
                        prebuiltVoiceConfig: { voiceName: 'Kore' },
                    },
                },
            },
        });
        const base64Audio = result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
        if (!base64Audio) {
            throw new Error("No audio data was generated.");
        }
        return base64Audio;
    } catch (error) {
        console.error("Error generating speech:", error);
        throw new Error("An error occurred while generating speech.");
    }
};

// FIX: Added missing editImage function to resolve import error in ImageEditor.tsx.
export const editImage = async (prompt: string, base64ImageData: string, mimeType: string): Promise<string> => {
  try {
    const model = 'gemini-2.5-flash-image';
    const result = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              data: base64ImageData,
              mimeType: mimeType,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseModalities: [Modality.IMAGE],
      },
    });

    for (const part of result.candidates[0].content.parts) {
      if (part.inlineData) {
        return part.inlineData.data;
      }
    }
    
    throw new Error("No image data was generated in the response.");
  } catch (error) {
    console.error("Error editing image:", error);
    throw new Error("An error occurred while editing the image.");
  }
};
