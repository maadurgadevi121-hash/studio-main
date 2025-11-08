# **App Name**: WhisperChef

## Core Features:

- Ingredient Input - Text: Allow users to manually input ingredients via a keyboard interface with auto-complete suggestions.
- Ingredient Input - Voice: Enable users to record their ingredients using voice input, transcribe the speech to text. Includes a tool for background noise filtering to enhance accuracy.
- Ingredient Input - Image: Allow users to upload images of ingredients and detect them using AI vision recognition.
- AI Recipe Generation: Combine ingredient inputs from all methods, clean the ingredient list, and use a tool utilizing GPT-4o or a free recipe API to generate 5 recipes, with names and short descriptions.
- Recipe Display: Display recipes in responsive grid cards, each showing the dish title, ingredients, and cooking time (without images).
- Recipe Details & Audio: Expand each recipe card to a full-screen view with step-by-step instructions and a YouTube video link. Enable an audio player using the SpeechSynthesis API to read instructions step-by-step with play/pause/next/prev/autoplay controls.
- User Data and Saved Recipes: Incorporate user authentication and data management capabilities, enabling users to save recipes in their favorites and share with friends.

## Style Guidelines:

- Primary color: Warm orange (#FF7043) to evoke a sense of appetite and energy, fitting for cooking applications.
- Background color: Off-white (#FAF9F6), offering a clean and modern aesthetic that is easy on the eyes and mimics a chef's workspace.
- Accent color: Sophisticated black (#212121), used for text and interactive elements to ensure clear contrast and a professional feel.
- Body text font: 'PT Sans' (sans-serif) for body text paired with 'Playfair' (serif) for recipe titles, provides a balanced modern feel.
- Note: currently only Google Fonts are supported.
- Use clean and minimalist icons for navigation and interactive elements.
- Responsive grid layout for recipe cards to ensure optimal viewing on different devices.
- Loading animations during AI processing to keep users engaged.