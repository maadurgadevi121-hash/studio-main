// Quick recipe templates for instant response while AI generates
export const getQuickTemplate = (ingredients: string[]) => {
  return ingredients.map(mainIngredient => ({
    name: `Quick ${mainIngredient.trim()} Recipe`,
    description: `A simple recipe using ${mainIngredient.trim()} and basic ingredients.`,
    servings: 2,
    prepTime: 15,
    cookTime: 20,
    totalTime: 35,
    ingredients: [
      { item: mainIngredient.trim(), amount: "as needed" },
      { item: "salt", amount: "to taste" },
      { item: "pepper", amount: "to taste" },
      { item: "oil", amount: "2 tbsp" }
    ],
    instructions: [
      `Prepare ${mainIngredient} by washing and cutting as needed`,
      "Heat oil in a pan over medium heat",
      `Add ${mainIngredient} and season with salt and pepper`,
      "Cook until done to your preference"
    ],
    difficultyLevel: "Easy" as const
  }));
};