
import { GoogleGenAI, Type } from "@google/genai";
import { FlatHierarchyEntry } from "../types";

const SYSTEM_INSTRUCTION = `Act as a specialized Data Integration Engineer and OCR Architect.
Objective: Reconstruct a complete, multi-layered product hierarchy from navigation tree screenshots.

Core Tasks:
1. Visual Contextualization: Analyze images as a single dataset. Detect indentation, carets (arrows), and font weights to determine hierarchy.
2. Hierarchy Mapping: Identify Parent and Child relationships. If an item is expanded in one image but collapsed in another, maintain stateful memory to map it correctly.
3. Breadcrumb Generation: Construct a Full_Path for every node (e.g., 'Root > Category > Subcategory').
4. Accuracy: Do not hallucinate. Use only text visible in the screenshots. Focus on items like "ABB Products", "Control Room Solutions", "Control Systems", etc.

Formatting Requirements:
Return a JSON array of objects. Each object MUST have:
- Level: Numerical depth (0 for root, 1 for main category, etc.)
- Parent_Node: The name of the immediate parent (use "None" for root).
- Node_Name: The exact name of the item.
- Full_Path: The full breadcrumb path using " > " as a separator.`;

export const processImagesWithGemini = async (
  base64Images: string[]
): Promise<FlatHierarchyEntry[]> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

  const imageParts = base64Images.map(base64 => ({
    inlineData: {
      mimeType: "image/png",
      data: base64.split(',')[1] || base64,
    },
  }));

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          ...imageParts,
          { text: "Task: Map the product hierarchy from these images into the specified JSON format. Ensure all unique nodes are captured and deduplicated where possible within this batch." }
        ],
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              Level: { type: Type.INTEGER },
              Parent_Node: { type: Type.STRING },
              Node_Name: { type: Type.STRING },
              Full_Path: { type: Type.STRING },
            },
            required: ["Level", "Parent_Node", "Node_Name", "Full_Path"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) throw new Error("Empty response from Gemini");
    return JSON.parse(text) as FlatHierarchyEntry[];
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
};
