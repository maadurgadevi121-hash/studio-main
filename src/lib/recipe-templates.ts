// Pre-generated recipe templates for instant response
export const basicTemplates = {
  vegetables: [
    {
      name: "Quick Stir Fry",
      description: "A quick and healthy vegetable stir fry",
      servings: 2,
      prepTime: 10,
      cookTime: 15,
      totalTime: 25,
      ingredients: [
        { item: "mixed vegetables", amount: "2 cups" },
        { item: "oil", amount: "2 tbsp" },
        { item: "garlic", amount: "2 cloves" },
        { item: "salt", amount: "to taste" }
      ],
      instructions: [
        "Heat oil in a pan",
        "Add chopped garlic",
        "Add vegetables and stir fry",
        "Season with salt and serve"
      ],
      difficultyLevel: "Easy"
    },
    {
      name: "Quick Vegetable Stir Fry",
      description: "A healthy and quick stir fry",
      servings: 2,
      prepTime: 5,
      cookTime: 8,
      totalTime: 13,
      ingredients: [
        { item: "mixed vegetables", amount: "2 cups", notes: "chopped" },
        { item: "soy sauce", amount: "1 tbsp" },
        { item: "garlic", amount: "2 cloves", notes: "minced" },
        { item: "oil", amount: "2 tbsp" },
        { item: "salt", amount: "to taste" }
      ],
      instructions: [
        "Heat oil in a pan on high heat",
        "Add minced garlic and stir for 30 seconds",
        "Add vegetables and stir fry for 5 minutes",
        "Add soy sauce and cook for 2 minutes",
        "Season with salt if needed and serve"
      ],
      difficultyLevel: "Easy"
    }
  ],
  mixed: [
    {
      name: "Quick Rice Bowl",
      description: "A delicious and easy rice bowl that works with any ingredients",
      servings: 2,
      prepTime: 5,
      cookTime: 15,
      totalTime: 20,
      ingredients: [
        { item: "rice", amount: "1 cup", notes: "cooked" },
        { item: "mixed vegetables", amount: "1 cup", notes: "any vegetables" },
        { item: "protein", amount: "1 cup", notes: "any protein (optional)" },
        { item: "soy sauce", amount: "1 tbsp" },
        { item: "oil", amount: "2 tbsp" },
        { item: "garlic", amount: "2 cloves", notes: "minced" },
        { item: "salt", amount: "to taste" }
      ],
      instructions: [
        "Heat oil in a large pan",
        "Add minced garlic and cook for 1 minute",
        "Add vegetables and protein if using",
        "Cook for 5 minutes, stirring occasionally",
        "Add cooked rice and soy sauce",
        "Stir-fry for 3-4 minutes until hot",
        "Season with salt and serve"
      ],
      difficultyLevel: "Easy"
    },
    {
      name: "Quick Noodles",
      description: "Fast and tasty noodles with any ingredients you have",
      servings: 2,
      prepTime: 5,
      cookTime: 10,
      totalTime: 15,
      ingredients: [
        { item: "noodles", amount: "200g", notes: "any type" },
        { item: "vegetables", amount: "1 cup", notes: "chopped" },
        { item: "soy sauce", amount: "2 tbsp" },
        { item: "oil", amount: "2 tbsp" },
        { item: "garlic", amount: "2 cloves", notes: "minced" },
        { item: "salt", amount: "to taste" }
      ],
      instructions: [
        "Cook noodles according to package instructions",
        "Heat oil in a pan on high heat",
        "Add minced garlic and stir for 30 seconds",
        "Add vegetables and cook for 3 minutes",
        "Add cooked noodles and soy sauce",
        "Stir-fry everything for 2 minutes",
        "Season and serve hot"
      ],
      difficultyLevel: "Easy"
    }
  ],
  proteins: [
    {
      name: "Quick Curry",
      description: "A quick and tasty curry with your choice of protein",
      servings: 2,
      prepTime: 5,
      cookTime: 15,
      totalTime: 20,
      ingredients: [
        { item: "protein", amount: "200g", notes: "chicken/paneer/tofu" },
        { item: "onion", amount: "1 medium", notes: "chopped" },
        { item: "tomato", amount: "1 medium", notes: "chopped" },
        { item: "ginger garlic paste", amount: "1 tsp" },
        { item: "curry powder", amount: "1 tbsp" },
        { item: "oil", amount: "2 tbsp" },
        { item: "salt", amount: "to taste" }
      ],
      instructions: [
        "Heat oil in a pan on medium heat",
        "Add chopped onions and cook till golden",
        "Add ginger garlic paste and cook for 1 minute",
        "Add protein and cook for 5 minutes",
        "Add tomatoes and curry powder",
        "Cook for 8-10 minutes until done",
        "Season with salt and serve hot"
      ],
      difficultyLevel: "Easy"
    },
    {
      name: "Quick Grilled Protein",
      description: "Simple and flavorful grilled protein",
      servings: 2,
      prepTime: 5,
      cookTime: 10,
      totalTime: 15,
      ingredients: [
        { item: "protein", amount: "200g", notes: "chicken/fish/paneer" },
        { item: "oil", amount: "2 tbsp" },
        { item: "garlic powder", amount: "1 tsp" },
        { item: "black pepper", amount: "1/2 tsp" },
        { item: "salt", amount: "to taste" }
      ],
      instructions: [
        "Heat a pan or grill on medium-high heat",
        "Season protein with garlic powder, pepper and salt",
        "Brush with oil",
        "Cook for 4-5 minutes on each side",
        "Let rest for 2 minutes before serving"
      ],
      difficultyLevel: "Easy"
    }
  ]
};

export function categorizeIngredients(ingredients: string): 'vegetables' | 'proteins' | 'mixed' {
  const lowerIngredients = ingredients.toLowerCase();
  if (lowerIngredients.match(/chicken|fish|meat|egg|paneer|tofu/)) {
    return 'proteins';
  }
  if (lowerIngredients.match(/vegetable|carrot|potato|tomato|onion/)) {
    return 'vegetables';
  }
  return 'mixed';
}