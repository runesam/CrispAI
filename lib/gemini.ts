import {
  GoogleGenerativeAI,
  Part,
} from "@google/generative-ai";

const ENHANCEMENT_PROMPT = `You are an expert image enhancement AI. Your task is to enhance the provided image to the highest possible quality.

Apply the following enhancements:
- Upscale and maximize resolution to 4K quality
- Reduce noise, grain, and artifacts
- Sharpen fine details and edges
- Restore accurate, vibrant colors and improve dynamic range
- Improve overall clarity and definition

Critical rules:
- Preserve the original content, subjects, and composition exactly
- Do not add, remove, or change any subjects or objects
- Do not apply artistic filters or stylistic changes
- Output must be a photorealistic, high-fidelity version of the original image

Return only the enhanced image with no additional commentary.`;

export interface EnhanceImageInput {
  base64Data: string;
  mimeType: string;
}

export interface EnhanceImageResult {
  enhanced: string;
  mimeType: string;
}

export async function enhanceImage(
  input: EnhanceImageInput
): Promise<EnhanceImageResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash-preview-image-generation",
    generationConfig: {
      // @ts-expect-error - responseModalities is supported but not yet typed
      responseModalities: ["image", "text"],
    },
  });

  const imagePart: Part = {
    inlineData: {
      data: input.base64Data,
      mimeType: input.mimeType,
    },
  };

  const result = await model.generateContent([ENHANCEMENT_PROMPT, imagePart]);
  const response = result.response;

  for (const candidate of response.candidates ?? []) {
    for (const part of candidate.content?.parts ?? []) {
      if (part.inlineData?.data) {
        return {
          enhanced: part.inlineData.data,
          mimeType: part.inlineData.mimeType ?? "image/png",
        };
      }
    }
  }

  throw new Error("Gemini did not return an enhanced image");
}
