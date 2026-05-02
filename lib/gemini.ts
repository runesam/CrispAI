import {
  GoogleGenerativeAI,
  Part,
} from "@google/generative-ai";

const ENHANCEMENT_PROMPT = `Enhance the image to true photorealistic realism while fully preserving composition, proportions, identity, and emotion. No beautification, stylization, or facial changes. Add natural imperfections: subtle asymmetry, uneven eyes/brows/lips, realistic skin texture with pores, fine lines, tiny blemishes, mild discoloration, uneven tones, and natural micro-shadows.No smooth or plastic skin. Improve clarity and depth without over-sharpening. Enhance micro-details: hair strands, fabric fibers, wrinkles, dust, wear, fingerprints, reflections. Use natural real-world lighting with imperfect shadows and soft highlights. Ultra-high-resolution, clean upscale, authentic photographic look.`;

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
