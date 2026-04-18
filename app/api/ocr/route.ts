import { NextRequest, NextResponse } from "next/server";
import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("image") as File;
    const holesCount = parseInt((formData.get("holes") as string) || "18");

    if (!file) {
      return NextResponse.json({ error: "No image provided." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const base64 = Buffer.from(bytes).toString("base64");
    const mediaType = file.type as "image/jpeg" | "image/png" | "image/webp" | "image/gif";

    const prompt = `This is a golf scorecard image. Extract ALL data carefully and return ONLY a JSON object.

SCORING SYSTEM — scores are already relative to par:
- 0 = Par (even)
- -1 = Birdie (one under par)
- -2 = Eagle (two under par)
- -3 or lower = Albatross / better
- +1 = Bogey
- +2 = Double Bogey
- +3 or higher = Triple Bogey or worse

CRITICAL — How under-par scores appear on Korean golf scorecards:
- A NUMBER INSIDE A CIRCLE (○) means NEGATIVE (under par). e.g., ①=−1, ②=−2, ③=−3
- A number with a minus sign (−1, −2) is negative — preserve the minus sign
- A plain number without any circle or minus sign is POSITIVE (over par) or zero
- 0 or "E" or "±0" means even par → output as 0
- NEVER output a circled number as a positive integer — always output it as negative
- NEVER drop a minus sign — if you see −1 output −1, not 1

VERIFY EACH CELL: Before writing each score, ask yourself:
  "Is this digit inside a circle?" → YES: output as negative integer
  "Does this digit have a minus sign?" → YES: output as negative integer
  "Is it a plain digit with no circle and no minus?" → output as positive integer

CRITICAL — Number Recognition:
- Common misreads to avoid: 3↔8, 6↔0, 1↔7, 4↔9, 5↔6
- Do NOT include the "total/합계/OUT/IN" row as individual hole scores
- This scorecard has exactly ${holesCount} holes. Extract exactly ${holesCount} scores per player.

Extraction rules:
- Extract all player names and their per-hole score (as signed integers)
- Extract par per hole if visible
- Extract golf course name if visible
- Extract date in YYYY-MM-DD format if visible
- Use null ONLY when a cell is completely unreadable

Return ONLY this JSON (no explanation, no markdown):
{
  "course_name": "course name or null",
  "played_at": "YYYY-MM-DD or null",
  "holes_count": ${holesCount},
  "par_per_hole": [4, 3, 5] or null,
  "players": [
    {
      "name": "player name",
      "scores": [0, -1, 1, -2]
    }
  ]
}`;

    const response = await anthropic.messages.create({
      model: "claude-opus-4-6",
      max_tokens: 2000,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: {
                type: "base64",
                media_type: mediaType,
                data: base64,
              },
            },
            {
              type: "text",
              text: prompt,
            },
          ],
        },
      ],
    });

    const text = response.content[0].type === "text" ? response.content[0].text : "";

    // Extract JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return NextResponse.json(
        { error: "Could not recognize the scorecard." },
        { status: 422 }
      );
    }

    const parsed = JSON.parse(jsonMatch[0]);
    return NextResponse.json(parsed);
  } catch (error) {
    console.error("OCR error:", error);
    return NextResponse.json(
      { error: "Error analyzing image." },
      { status: 500 }
    );
  }
}
