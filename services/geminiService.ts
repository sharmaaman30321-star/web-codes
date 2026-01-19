
import { GoogleGenAI, Type } from "@google/genai";
import { Subject, AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeCodeSnippet = async (code: string): Promise<AnalysisResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `Analyze the following web code. Categorize it strictly as HTML, CSS, or JavaScript. Provide a professional title, explain the technical logic, and suggest performance or best-practice optimizations. \n\nCode:\n${code}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          subject: { 
            type: Type.STRING, 
            description: "Must be one of: HTML, CSS, JavaScript"
          },
          explanation: { type: Type.STRING },
          suggestedOptimizations: { type: Type.STRING }
        },
        required: ["title", "subject", "explanation", "suggestedOptimizations"]
      }
    }
  });

  try {
    const result = JSON.parse(response.text || '{}');
    let detectedSubject = Subject.HTML;
    if (result.subject?.toLowerCase().includes('javascript')) detectedSubject = Subject.JAVASCRIPT;
    else if (result.subject?.toLowerCase().includes('css')) detectedSubject = Subject.CSS;

    return {
      title: result.title || "Untitled Project",
      subject: detectedSubject,
      explanation: result.explanation || "No explanation provided.",
      suggestedOptimizations: result.suggestedOptimizations || "No optimizations suggested."
    };
  } catch (error) {
    console.error("Failed to parse Gemini response", error);
    throw new Error("Failed to analyze code");
  }
};

export const explainCodeOnly = async (code: string): Promise<string> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `As an expert web developer, explain this code simply for students. Focus on how it contributes to the web page structure, style, or functionality:\n\n${code}`,
  });
  return response.text || "Could not generate explanation.";
};
