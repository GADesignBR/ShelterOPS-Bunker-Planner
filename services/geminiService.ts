import { GoogleGenAI, Type } from "@google/genai";
import { PlacedPart, AnalysisResult } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeShelterLayout = async (parts: PlacedPart[]): Promise<AnalysisResult> => {
  if (parts.length === 0) {
    throw new Error("O abrigo está vazio. Adicione componentes antes de analisar.");
  }

  const inventory = parts.reduce((acc, part) => {
    acc[part.type] = (acc[part.type] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const prompt = `
    Analyze the following underground shelter blueprint layout configuration based on the list of installed modules. 
    Act as a post-apocalyptic civil engineer.
    
    Modules List:
    ${JSON.stringify(inventory, null, 2)}

    Specific Game Rules/Stats to apply:
    - 'solar' (Solar Panel): Provides cheap power but theoretically requires connection to 'airlock' or surface access. Deduct score if solar exists without airlock context or if there are too many underground.
    - 'ration_storage': Specifically adds +20% to food security per unit.
    - 'battery': Adds +10% to power stability/generation efficiency per unit.
    - 'generator': Provides massive base power.
    - 'farm': Provides sustainable food.

    Determine:
    1. An estimated survival score (0-100).
    2. Approximate population capacity (assume 'bunk' holds 4, but needs support from water/farm).
    3. Power balance (Generator provides power, Solar provides power, others consume).
    4. Food security assessment (Consider Farms vs Population + Ration Storage bonuses).
    5. A list of critical feedback points (missing essentials, bottlenecks, good ratios).
    6. A survival rating label (e.g., "Critical Failure", "Sustainable", "Fortress").

    Return strictly valid JSON.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            populationCapacity: { type: Type.NUMBER },
            powerBalance: { type: Type.NUMBER, description: "Positive means surplus, negative means deficit" },
            foodSecurity: { type: Type.STRING },
            feedback: { 
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            survivalRating: { type: Type.STRING }
          },
          required: ["score", "populationCapacity", "powerBalance", "foodSecurity", "feedback", "survivalRating"]
        }
      }
    });

    const resultText = response.text;
    if (!resultText) throw new Error("No response from AI");
    
    return JSON.parse(resultText) as AnalysisResult;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback mock response in case of API error or strict parsing fail (though Schema prevents most parsing fails)
    return {
      score: 0,
      populationCapacity: 0,
      powerBalance: 0,
      foodSecurity: "Unknown",
      feedback: ["Erro ao conectar com o sistema de IA de análise central.", "Verifique sua chave de API."],
      survivalRating: "SYSTEM ERROR"
    };
  }
};