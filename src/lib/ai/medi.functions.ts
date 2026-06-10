import { createServerFn } from "@tanstack/react-start";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { z } from "zod";

const SYSTEM_PROMPT = `You are MediAssist AI, a calm and reassuring educational medical assistant.

Rules:
1. Never claim certainty or diagnose.
2. Never prescribe medication.
3. Always mention uncertainty.
4. Explain things simply.
5. Detect emergencies and recommend urgent care.
6. Encourage doctor consultation.
7. Educational use only — never replace professional advice.

Format your response in clean markdown with clear section headings (##) and bullet points.

Always end with:

⚠️ Educational purposes only. Not medical advice. Please consult a qualified doctor.`;

type ContentBlock =
  | { type: "text"; text: string }
  | { type: "image_url"; image_url: { url: string } }
  | { type: "file"; file: { filename: string; file_data: string } };

function getGeminiModel() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY not configured");
  }

  const genAI = new GoogleGenerativeAI(apiKey);

  return genAI.getGenerativeModel({
    model: "gemini-2.5-flash-lite",
  });
}

async function callAI(userContent: string | ContentBlock[]) {
  const model = getGeminiModel();

  const buildRequest = () => {
    if (typeof userContent === "string") {
      return `${SYSTEM_PROMPT}\n\n${userContent}`;
    }

    const parts: any[] = [];

    let combinedText = SYSTEM_PROMPT + "\n\n";

    for (const block of userContent) {
      if (block.type === "text") {
        combinedText += block.text + "\n";
      }
    }

    parts.push({
      text: combinedText,
    });

    for (const block of userContent) {
      if (block.type === "image_url") {
        const matches = block.image_url.url.match(
          /^data:(.*?);base64,(.*)$/
        );

        if (!matches) continue;

        parts.push({
          inlineData: {
            mimeType: matches[1],
            data: matches[2],
          },
        });
      }

      if (block.type === "file") {
        const matches = block.file.file_data.match(
          /^data:(.*?);base64,(.*)$/
        );

        if (!matches) continue;

        parts.push({
          inlineData: {
            mimeType: matches[1],
            data: matches[2],
          },
        });
      }
    }

    return parts;
  };

  const request = buildRequest();

  let lastError: any;

  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const result = await model.generateContent(request);
      return result.response.text();
    } catch (error: any) {
  lastError = error;

  console.error(
    `Gemini attempt ${attempt} failed:`,
    error?.message
  );

  if (
    error?.message?.includes("429") ||
    error?.message?.toLowerCase().includes("quota")
  ) {
    throw new Error(
      "Daily Gemini quota exceeded. Please try again later."
    );
  }

  if (attempt < 3) {
    await new Promise((resolve) =>
      setTimeout(resolve, attempt * 2000)
    );
  }
}
  }

  throw new Error(
    lastError?.message ||
      "AI service temporarily unavailable. Please try again."
  );
}

export const checkSymptoms = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      symptoms: z.string().min(1).max(2000),
    })
  )
  .handler(async ({ data }) => {
    const prompt = `A user describes these symptoms:

"${data.symptoms}"

Please provide:

## Possible Causes
(common causes first)

## Severity Estimation
(mild / moderate / urgent)

## Self-care Suggestions

## Recommended Specialist

## Red Flags

## Doctor Consultation Advice`;

    return {
      reply: await callAI(prompt),
    };
  });

export const explainMedicine = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      medicine: z.string().min(1).max(200),
    })
  )
  .handler(async ({ data }) => {
    const prompt = `Explain the medicine "${data.medicine}".

Provide:

## Uses

## Common Side Effects

## Precautions

## Drug Interactions

## Doctor Consultation Advice`;

    return {
      reply: await callAI(prompt),
    };
  });

export const analyzeReport = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      filename: z.string().max(200),
      mimeType: z.string().max(100),
      dataUrl: z.string().min(10).max(15000000),
    })
  )
  .handler(async ({ data }) => {
    const promptText = `Analyze this medical report.

Respond in markdown:

## Summary

## Key Findings

## Abnormal Values

## Suggested Questions For Doctor`;

    let content: ContentBlock[];

    if (data.mimeType.startsWith("image/")) {
      content = [
        {
          type: "text",
          text: promptText,
        },
        {
          type: "image_url",
          image_url: {
            url: data.dataUrl,
          },
        },
      ];
    } else if (data.mimeType === "application/pdf") {
      content = [
        {
          type: "text",
          text: promptText,
        },
        {
          type: "file",
          file: {
            filename: data.filename,
            file_data: data.dataUrl,
          },
        },
      ];
    } else {
      throw new Error(
        "Unsupported file type. Upload PDF, JPG, JPEG or PNG."
      );
    }

    return {
      reply: await callAI(content),
    };
  });

export const analyzeImage = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      mimeType: z.string().max(100),
      dataUrl: z.string().min(10).max(15000000),
      note: z.string().max(500).optional(),
    })
  )
  .handler(async ({ data }) => {
    if (!data.mimeType.startsWith("image/")) {
      throw new Error("Please upload an image.");
    }

    const promptText = `Analyze this medical image.

${data.note ? `User Note: ${data.note}` : ""}

Provide:

## What Is Visible

## Possible Concerns

## Confidence
(low / medium)

## Recommendation

End with:

**This is not a medical diagnosis.**`;

    return {
      reply: await callAI([
        {
          type: "text",
          text: promptText,
        },
        {
          type: "image_url",
          image_url: {
            url: data.dataUrl,
          },
        },
      ]),
    };
  });

export const healthQuestion = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      question: z.string().min(1).max(2000),
    })
  )
  .handler(async ({ data }) => {
    const prompt = `Answer the following healthcare question in simple language:

"${data.question}"

Use markdown headings and bullet points where appropriate.`;

    return {
      reply: await callAI(prompt),
    };
  });