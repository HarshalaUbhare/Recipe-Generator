import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { ingredients, servings, dietary, cuisine, cookingTime, difficulty } =
      body;

    const prompt = `Create a detailed recipe using these ingredients: ${ingredients}.
Number of servings: ${servings} people
${dietary ? `Dietary restrictions: ${dietary}` : ""}
${cuisine ? `Cuisine style: ${cuisine}` : ""}
${cookingTime ? `Cooking time: ${cookingTime}` : ""}
${difficulty ? `Difficulty level: ${difficulty}` : ""}

IMPORTANT: Scale all ingredient measurements to serve exactly ${servings} people.

Respond ONLY with a valid JSON object (no markdown, no code blocks, no explanations):
{
  "name": "recipe name",
  "ingredients": ["ingredient 1 with measurement", "ingredient 2 with measurement"],
  "instructions": ["step 1", "step 2", "step 3"],
  "prepTime": "X mins",
  "cookTime": "X mins",
  "servings": "${servings}",
  "tips": "helpful cooking tips"
}`;

    const response = await fetch(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: "llama-3.3-70b-versatile",
          messages: [
            {
              role: "system",
              content:
                "You are a professional chef. Always respond with valid JSON only, no markdown formatting.",
            },
            {
              role: "user",
              content: prompt,
            },
          ],
          temperature: 0.7,
          max_tokens: 2048,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      console.error("Groq API Error:", data);
      throw new Error(data.error?.message || "Failed to generate recipe");
    }

    const text = data.choices[0].message.content;

    // Return in same format as before for compatibility
    return NextResponse.json({
      content: [{ text: text }],
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      {
        error: "Failed to generate recipe",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
