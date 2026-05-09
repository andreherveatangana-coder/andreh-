import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeECG(bpm: number, rhythmType: string) {
  const prompt = `
    Vous êtes un cardiologue expert en IA. 
    Analysez ces paramètres d'ECG simulés :
    - Fréquence cardiaque : ${bpm} BPM
    - Type de rythme : ${rhythmType}
    
    Fournissez une brève analyse (3-4 phrases) en français sur l'état général simulé et quelques recommandations cardiologiques standards.
    Répondez sous forme de JSON avec les champs : 'summary', 'conclusion', 'recommendations' (tableau).
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return {
      summary: "Analyse indisponible pour le moment.",
      conclusion: "Veuillez vérifier votre connexion ou clé API.",
      recommendations: ["Consultez un médecin en cas de doute."]
    };
  }
}
