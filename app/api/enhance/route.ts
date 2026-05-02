import { NextRequest, NextResponse } from "next/server";
import { enhanceImage } from "@/lib/gemini";

const MAX_FILES = 5;
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

function friendlyError(raw: string): string {
  if (raw.includes("429") || raw.includes("Too Many Requests") || raw.includes("prepayment credits")) {
    return "API quota exceeded. Please top up your Gemini API credits at aistudio.google.com and try again.";
  }
  if (raw.includes("403") || raw.includes("API_KEY_INVALID") || raw.includes("Permission denied")) {
    return "Invalid or missing Gemini API key. Please check your server configuration.";
  }
  if (raw.includes("500") || raw.includes("Internal")) {
    return "Gemini service error. Please try again in a moment.";
  }
  if (raw.includes("did not return an enhanced image")) {
    return "Gemini processed the image but returned no output. Try a different image or format.";
  }
  return "Enhancement failed. Please try again.";
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("images") as File[];

    // --- Validation ---
    if (!files || files.length === 0) {
      return NextResponse.json({ error: "No images provided" }, { status: 400 });
    }
    if (files.length > MAX_FILES) {
      return NextResponse.json(
        { error: `Maximum ${MAX_FILES} images allowed` },
        { status: 400 }
      );
    }

    for (const file of files) {
      if (!ALLOWED_MIME_TYPES.includes(file.type)) {
        return NextResponse.json(
          { error: `Unsupported file type: ${file.type}. Use JPEG, PNG, WebP, or GIF.` },
          { status: 400 }
        );
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        return NextResponse.json(
          { error: `File "${file.name}" exceeds the 10 MB size limit.` },
          { status: 400 }
        );
      }
    }

    // --- Process each image (sequential to avoid rate-limit issues) ---
    const results: Array<{
      index: number;
      name: string;
      enhanced?: string;
      mimeType?: string;
      error?: string;
    }> = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        const arrayBuffer = await file.arrayBuffer();
        const base64Data = Buffer.from(arrayBuffer).toString("base64");

        const result = await enhanceImage({
          base64Data,
          mimeType: file.type,
        });

        results.push({
          index: i,
          name: file.name,
          enhanced: result.enhanced,
          mimeType: result.mimeType,
        });
      } catch (err) {
        const raw = err instanceof Error ? err.message : "Enhancement failed";
        const message = friendlyError(raw);
        results.push({ index: i, name: file.name, error: message });
      }
    }

    return NextResponse.json({ results });
  } catch (err) {
    console.error("[/api/enhance] Unexpected error:", err);
    return NextResponse.json(
      { error: "An unexpected server error occurred" },
      { status: 500 }
    );
  }
}

// Route segment config - increase max request body size for large image uploads
export const maxDuration = 60; // seconds - Gemini can take a while for 5 images
