"use client";

import React, { useState } from "react";
import {
  ChefHat,
  Sparkles,
  Clock,
  Flame,
  Utensils,
  Loader2,
} from "lucide-react";
import { Recipe } from "@/types/recipe";

export default function RecipeGenerator() {
  const [ingredients, setIngredients] = useState("");
  const [servings, setServings] = useState("4");
  const [dietary, setDietary] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [cookingTime, setCookingTime] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(false);

  const generateRecipe = async () => {
    if (!ingredients.trim()) {
      alert("Please enter at least one ingredient!");
      return;
    }

    setLoading(true);
    setRecipe(null);

    try {
      const response = await fetch("/api/generate-recipe", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ingredients,
          servings,
          dietary,
          cuisine,
          cookingTime,
          difficulty,
        }),
      });

      const data = await response.json();

      // DEBUG: Log everything
      console.log("Response status:", response.status);
      console.log("Response data:", data);

      if (!response.ok || data.error) {
        const errorMsg = data.details || data.error || "Unknown error";
        console.error("API Error:", errorMsg);
        alert(`API Error: ${errorMsg}`);
        return;
      }

      if (
        !data.content ||
        !Array.isArray(data.content) ||
        data.content.length === 0
      ) {
        console.error("Invalid data structure:", data);
        alert("Invalid response format from API");
        return;
      }

      const recipeText = data.content[0].text;

      const jsonMatch = recipeText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const recipeData = JSON.parse(jsonMatch[0]);
        setRecipe(recipeData);
      } else {
        setRecipe({ raw: recipeText } as Recipe);
      }
    } catch (error) {
      console.error("Full error:", error);
      alert(
        `Failed to generate recipe: ${
          error instanceof Error ? error.message : JSON.stringify(error)
        }`
      );
    } finally {
      setLoading(false);
    }
  };
  return (
    <div
      className="min-h-screen bg-linear-to-br from-orange-50 via-amber-50 to-yellow-50 p-6"
      suppressHydrationWarning
    >
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-3">
            <ChefHat className="w-10 h-10 text-orange-600" />
            <h1 className="text-4xl font-bold text-gray-800">
              AI Recipe Generator
            </h1>
          </div>
          <p className="text-gray-600">
            Turn your ingredients into delicious recipes with AI magic ✨
          </p>
        </div>

        {/* Input Form */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-8">
          <div className="space-y-5">
            {/* Ingredients */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Available Ingredients *
              </label>
              <textarea
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="e.g., chicken breast, tomatoes, garlic, pasta..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 transition-colors text-gray-700"
                rows={3}
              />
            </div>

            {/* Number of Servings */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Number of People
              </label>
              <div className="flex items-center gap-4">
                <button
                  onClick={() =>
                    setServings(Math.max(1, parseInt(servings) - 1).toString())
                  }
                  className="w-12 h-12 bg-orange-100 hover:bg-orange-200 rounded-lg font-bold text-orange-600 transition-colors"
                >
                  -
                </button>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={servings}
                  onChange={(e) => setServings(e.target.value)}
                  className="w-24 px-4 py-3 border-2 border-gray-200 rounded-lg text-center font-bold text-lg focus:outline-none focus:border-orange-400 transition-colors"
                />
                <button
                  onClick={() =>
                    setServings(Math.min(20, parseInt(servings) + 1).toString())
                  }
                  className="w-12 h-12 bg-orange-100 hover:bg-orange-200 rounded-lg font-bold text-orange-600 transition-colors"
                >
                  +
                </button>
                <span className="text-gray-600 font-medium">people</span>
              </div>
            </div>

            {/* Filters Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Dietary Restrictions */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Dietary Restrictions
                </label>
                <select
                  value={dietary}
                  onChange={(e) => setDietary(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 transition-colors text-gray-700"
                >
                  <option value="">Any</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="vegan">Vegan</option>
                  <option value="gluten-free">Gluten-Free</option>
                  <option value="dairy-free">Dairy-Free</option>
                  <option value="keto">Keto</option>
                  <option value="paleo">Paleo</option>
                </select>
              </div>

              {/* Cuisine */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Cuisine Preference
                </label>
                <select
                  value={cuisine}
                  onChange={(e) => setCuisine(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 transition-colors text-gray-700"
                >
                  <option value="">Any</option>
                  <option value="italian">Italian</option>
                  <option value="mexican">Mexican</option>
                  <option value="chinese">Chinese</option>
                  <option value="indian">Indian</option>
                  <option value="thai">Thai</option>
                  <option value="japanese">Japanese</option>
                  <option value="mediterranean">Mediterranean</option>
                  <option value="american">American</option>
                </select>
              </div>

              {/* Cooking Time */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Cooking Time
                </label>
                <select
                  value={cookingTime}
                  onChange={(e) => setCookingTime(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 transition-colors text-gray-700"
                >
                  <option value="">Any</option>
                  <option value="under 15 minutes">Under 15 min</option>
                  <option value="15-30 minutes">15-30 min</option>
                  <option value="30-60 minutes">30-60 min</option>
                  <option value="over 1 hour">Over 1 hour</option>
                </select>
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:outline-none focus:border-orange-400 transition-colors text-gray-700"
                >
                  <option value="">Any</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            {/* Generate Button */}
            <button
              onClick={generateRecipe}
              disabled={loading}
              className="w-full bg-linear-to-r from-orange-500 to-amber-500 text-white py-4 rounded-lg font-semibold text-lg hover:from-orange-600 hover:to-amber-600 transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Cooking up something delicious...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Recipe
                </>
              )}
            </button>
          </div>
        </div>

        {/* Recipe Display */}
        {recipe && (
          <div className="bg-white rounded-2xl shadow-xl p-8 animate-fade-in">
            {recipe.raw ? (
              <pre className="whitespace-pre-wrap text-gray-700">
                {recipe.raw}
              </pre>
            ) : (
              <>
                <h2 className="text-3xl font-bold text-gray-800 mb-6 flex items-center gap-3">
                  <Utensils className="w-8 h-8 text-orange-500" />
                  {recipe.name}
                </h2>

                {/* Meta Info */}
                <div className="flex flex-wrap gap-4 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex items-center gap-2 bg-orange-50 px-4 py-2 rounded-lg">
                    <Clock className="w-4 h-4 text-orange-600" />
                    <span className="text-sm font-medium text-gray-700">
                      Prep: {recipe.prepTime}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-amber-50 px-4 py-2 rounded-lg">
                    <Flame className="w-4 h-4 text-amber-600" />
                    <span className="text-sm font-medium text-gray-700">
                      Cook: {recipe.cookTime}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 bg-yellow-50 px-4 py-2 rounded-lg">
                    <ChefHat className="w-4 h-4 text-yellow-600" />
                    <span className="text-sm font-medium text-gray-700">
                      Servings: {recipe.servings}
                    </span>
                  </div>
                </div>

                {/* Ingredients */}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    Ingredients
                  </h3>
                  <ul className="space-y-2">
                    {recipe.ingredients.map((ing, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="text-orange-500 font-bold mt-1">
                          •
                        </span>
                        <span className="text-gray-700">{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Instructions */}
                <div className="mb-8">
                  <h3 className="text-xl font-bold text-gray-800 mb-4">
                    Instructions
                  </h3>
                  <ol className="space-y-4">
                    {recipe.instructions.map((step, idx) => (
                      <li key={idx} className="flex gap-4">
                        <span className="shrink-0 w-8 h-8 bg-linear-to-br from-orange-500 to-amber-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                          {idx + 1}
                        </span>
                        <span className="text-gray-700 pt-1">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>

                {/* Tips */}
                {recipe.tips && (
                  <div className="bg-linear-to-r from-orange-50 to-amber-50 rounded-lg p-6">
                    <h3 className="text-lg font-bold text-gray-800 mb-2 flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-orange-500" />
                      Chef's Tips
                    </h3>
                    <p className="text-gray-700">
                      This is a mock recipe for development.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
