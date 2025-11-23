import { GoogleGenAI, Type, Schema } from "@google/genai";
import { SentimentData } from "../types";

// Define the schema for the structured JSON response we want from Gemini
const sentimentSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    emotion: {
      type: Type.STRING,
      description: "A emoção predominante detectada no rosto (ex: Felicidade Radiante, Melancolia, Foco Intenso, Surpresa, Ceticismo).",
    },
    confidence: {
      type: Type.NUMBER,
      description: "Nível de confiança da análise de 0 a 100.",
    },
    description: {
      type: Type.STRING,
      description: "Uma descrição breve, perspicaz e levemente poética sobre a expressão facial e o que ela sugere sobre o estado de espírito da pessoa (em Português do Brasil).",
    },
    emoji: {
      type: Type.STRING,
      description: "Um único emoji que melhor representa a emoção específica.",
    },
  },
  required: ["emotion", "confidence", "description", "emoji"],
};

export const analyzeFaceFrame = async (base64Image: string): Promise<SentimentData> => {
  if (!process.env.API_KEY) {
    throw new Error("API Key not found in environment variables");
  }

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            text: `Atue como um especialista em linguagem corporal, microexpressões faciais e psicologia comportamental. 
            Analise a imagem do rosto fornecida com extrema atenção aos detalhes (olhos, boca, sobrancelhas, tensão muscular).
            
            Identifique a emoção e o sentimento exatos. Não seja genérico. Se a expressão for neutra, descreva se é um 'neutro atento', 'neutro entediado' ou 'sereno'.
            
            Retorne APENAS o JSON conforme o schema especificado.`,
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image,
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: sentimentSchema,
        temperature: 0.5, // Balanced creativity and precision
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from Gemini");
    }

    const data = JSON.parse(text) as SentimentData;
    return data;

  } catch (error) {
    console.error("Error analyzing face with Gemini:", error);
    throw error;
  }
};