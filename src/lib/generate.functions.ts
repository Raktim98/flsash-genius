import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const optionSchema = z.object({
  id: z.string(),
  text: z.string(),
});

export const generatedSchema = z.object({
  flashcards: z.array(
    z.object({
      id: z.string(),
      question: z.string(),
      answer: z.string(),
    }),
  ),
  quiz: z.array(
    z.object({
      id: z.string(),
      difficulty: z.string(),
      question: z.string(),
      options: z.array(optionSchema),
      correctOptionId: z.string(),
      explanation: z.string(),
    }),
  ),
});

export type GeneratedStudySet = z.infer<typeof generatedSchema>;

const PROMPT = `Generate study materials from the following notes.

Requirements:
1. Create exactly 10 flashcards. Each flashcard has a concise "question" and a clear, self-contained "answer" (1-2 sentences).

2. Create exactly 5 multiple-choice quiz questions based on the same notes.

3. Distribute quiz difficulty as:
   - 2 easy
   - 2 medium
   - 1 hard

4. Each question must have exactly 4 options.

5. Only one option is correct.

6. Include a 1-sentence explanation for why the correct answer is right.

7. Do not invent facts that are not supported by the notes.

8. Return ONLY valid JSON. Do not use markdown code fences or additional commentary.

STUDY NOTES:
"""
{{notes}}
"""

Return JSON in exactly this shape:

{
  "flashcards": [
    {
      "id": "fc-1",
      "question": "Question here",
      "answer": "Answer here"
    }
  ],
  "quiz": [
    {
      "id": "q-1",
      "difficulty": "easy",
      "question": "Question here",
      "options": [
        {
          "id": "a",
          "text": "Option A"
        },
        {
          "id": "b",
          "text": "Option B"
        },
        {
          "id": "c",
          "text": "Option C"
        },
        {
          "id": "d",
          "text": "Option D"
        }
      ],
      "correctOptionId": "b",
      "explanation": "Explanation here"
    }
  ]
}`;

export const generateStudySet = createServerFn({ method: "POST" })
  .inputValidator((data) =>
    z
      .object({
        notes: z.string().min(1).max(20000),
      })
      .parse(data),
  )
  .handler(async ({ data }) => {
    const apiKey = process.env["GEMINI_API_KEY"];

    if (!apiKey) {
      throw new Error(
        "Gemini AI is not configured. Please add GEMINI_API_KEY to your .env file.",
      );
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: "You are a study assistant that returns strict JSON only.",
              },
            ],
          },
          contents: [
            {
              role: "user",
              parts: [
                {
                  text: PROMPT.replace("{{notes}}", data.notes),
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      },
    );

    if (!response.ok) {
      const body = await response.text();

      if (response.status === 400) {
        throw new Error(`Gemini request was invalid: ${body.slice(0, 300)}`);
      }

      if (response.status === 401 || response.status === 403) {
        throw new Error(
          "Gemini API key is invalid or does not have permission.",
        );
      }

      if (response.status === 429) {
        throw new Error(
          "Gemini API rate limit reached. Please try again later.",
        );
      }

      throw new Error(
        `Gemini API request failed (${response.status}): ${body.slice(0, 300)}`,
      );
    }

    const payload = (await response.json()) as {
      candidates?: Array<{
        content?: {
          parts?: Array<{
            text?: string;
          }>;
        };
      }>;
    };

    const raw =
      payload.candidates?.[0]?.content?.parts?.[0]?.text ?? "";

    if (!raw) {
      throw new Error("Gemini returned an empty response.");
    }

    const cleaned = raw
      .trim()
      .replace(/^```(?:json)?/i, "")
      .replace(/```$/i, "")
      .trim();

    let parsed: unknown;

    try {
      parsed = JSON.parse(cleaned);
    } catch {
      throw new Error(
        "Gemini returned an unreadable response. Please try again.",
      );
    }

    return generatedSchema.parse(parsed);
  });